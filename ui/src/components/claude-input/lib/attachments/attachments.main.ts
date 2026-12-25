// Runs in the main process (see the top of main.ts): the part of attaching files to a
// message that the page can't do itself (attachments.ts beside this file is the page's
// part). The files are copied where Claude can read them, images go inside the message,
// and the prompt names the copies (see messageContent). ClaudeInput.main.ts does this for
// each message it sends or steers. An image pasted into the text box is saved to disk
// first (see savePastedImage), for TextBox.main.ts.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { NameCandidates } from '../../../../lib/nameCandidates.main.ts';
import { ImageRoom } from './imageRoom.main.ts';
import type { ImageBlock } from './ImageBlock.main.ts';

// What a message says to claude (see Attachments.messageContent): its text alone, or its
// images and then its text.
export type MessageContent = string | (ImageBlock | { type: 'text'; text: string })[];

export class Attachments {
  // Where the files you attach to a message are copied for Claude to read: a folder of
  // the app's own in the system's temp folder, with one folder in it per message. claude
  // may read all of it on every message (--add-dir), so it can open a file you attached
  // earlier in the conversation again, or one on a message steered into its turn, while
  // your own folders stay as out of its reach as before.
  static readonly FOLDER = path.join(os.tmpdir(), 'floqix', 'attachments');

  // Where an image pasted into the text box is saved until its message goes, which copies
  // it into FOLDER as it does any file (see savePastedImage): a folder beside FOLDER, so
  // Claude can't read an image you pasted and then took off the message, with one folder
  // in it per image, so two pastes don't share a name.
  static readonly PASTED = path.join(os.tmpdir(), 'floqix', 'pasted');

  // The kinds of image Claude can see in a message: each one's type, the extension a pasted
  // one is saved with, and whether a file's first 12 bytes (head, as latin1 text) start a
  // file of the kind, as its name may not say. A screenshot comes from the clipboard as a
  // PNG.
  private static readonly IMAGE_KINDS: { type: string; ext: string; starts: (head: string) => boolean }[] = [
    { type: 'image/png', ext: '.png', starts: (head) => head.startsWith('\x89PNG\r\n\x1a\n') },
    { type: 'image/jpeg', ext: '.jpg', starts: (head) => head.startsWith('\xff\xd8\xff') },
    { type: 'image/gif', ext: '.gif', starts: (head) => head.startsWith('GIF87a') || head.startsWith('GIF89a') },
    { type: 'image/webp', ext: '.webp', starts: (head) => head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP' },
  ];

  // How many bytes of images a message carries inside it (see messageContent): as much as
  // claude was seen to take in one message, a 17 MB image, in a test on 2026-11-29.
  // claude shrinks each image to what the model reads before sending it on, so a big
  // screenshot costs no more than a small one. Images past it are listed for Claude to
  // read, as other files are.
  private static readonly IMAGES_IN_MESSAGE_BYTES = 16 * 1024 * 1024;

  // Saves an image pasted into the text box, which isn't on disk, from its type and its
  // bytes (a Uint8Array), as image.png (or .jpg, .gif or .webp) in a new folder under
  // PASTED, and resolves with its path, for the message to carry as it would a file dropped
  // on the box. Rejects with what went wrong, such as a kind of file Claude can't read.
  static async savePastedImage(type: string, bytes: Uint8Array) {
    const ext = Attachments.IMAGE_KINDS.find((kind) => kind.type === type)?.ext;
    if (!ext) throw new Error(`Only a PNG, JPEG, GIF or WebP image can be pasted, not ${type || 'this file'}.`);
    if (!ArrayBuffer.isView(bytes)) throw new Error("The app couldn't read the pasted image.");
    const folder = path.join(Attachments.PASTED, crypto.randomUUID());
    await fs.promises.mkdir(folder, { recursive: true });
    const saved = path.join(folder, `image${ext}`);
    await fs.promises.writeFile(saved, bytes);
    return saved;
  }

  // Copies the files attached to a message (their paths on disk) into a new folder under
  // FOLDER, and resolves with the copies' paths. Two files with the same name are both
  // kept, the second as "name (2).ext". Rejects with what went wrong, such as a file that
  // has gone.
  static async stage(files: string[]) {
    if (files.length === 0) return [];
    const folder = path.join(Attachments.FOLDER, crypto.randomUUID());
    await fs.promises.mkdir(folder, { recursive: true });
    const taken = new Set<string>();
    const copies: string[] = [];
    for (const file of files) {
      const { name, ext } = path.parse(file);
      const candidates = new NameCandidates((n) => `${name} (${n})${ext}`, `${name}${ext}`);
      let copy = candidates.next();
      while (taken.has(copy.toLowerCase())) copy = candidates.next();
      taken.add(copy.toLowerCase());
      try {
        await fs.promises.copyFile(file, path.join(folder, copy));
      } catch (error) {
        // Node's file functions reject with this kind of error.
        const { code, message } = error as NodeJS.ErrnoException;
        throw new Error(`Couldn't attach ${name}${ext}: ${code === 'ENOENT' ? "it's no longer there" : message}`);
      }
      copies.push(path.join(folder, copy));
    }
    return copies;
  }

  // What a message says to claude: the prompt and the files attached to it (the copies'
  // paths; see stage). Images go inside the message, as the Claude Code extension for VS
  // Code sends them, ahead of the text, where Claude reads them best, up to
  // IMAGES_IN_MESSAGE_BYTES in all, so Claude sees them without opening them. The text
  // gives their paths as well, so Claude can still use the files, and lists the other files
  // for it to read (see withAttachments). Resolves with the text alone when no image goes
  // inside, or else with the message's blocks: the images, then the text.
  static async messageContent(prompt: string, copies: string[]): Promise<MessageContent> {
    const { images, shown, others } = await Attachments.imagesAndOthers(copies);
    const text = Attachments.withAttachments(prompt, others, shown);
    return images.length === 0 ? text : [...images, { type: 'text', text }];
  }

  // What a message to a session on a host says to claude: the prompt, with the images
  // attached to it (the copies' paths; see stage) inside it, ahead of the text, as
  // messageContent puts them. claude there can't read a file on the local machine, so the
  // images go without their paths, and a message with any other file, or with more images
  // than go inside one, is rejected, saying which files can't go.
  static async hostMessageContent(prompt: string, copies: string[]): Promise<MessageContent> {
    const { images, others } = await Attachments.imagesAndOthers(copies);
    if (others.length > 0) {
      const names = others.map((copy) => path.basename(copy)).join(', ');
      throw new Error(`Only images can go with a message to a session in a container or on a host for now, so ${names} can't.`);
    }
    if (images.length === 0) return prompt;
    return prompt.trim() ? [...images, { type: 'text', text: prompt }] : images;
  }

  // The files attached to a message, as the page names them (their paths on disk), when
  // they're a list of absolute paths, which is all the app sends.
  static filesAreValid(files: unknown): files is string[] {
    return Array.isArray(files) && files.every((file) => typeof file === 'string' && path.isAbsolute(file));
  }

  // The files attached to a message (the copies' paths; see stage), sorted: the images that
  // go inside it (images), up to IMAGES_IN_MESSAGE_BYTES, with their copies' paths (shown),
  // and the other files (others), images past that among them.
  private static async imagesAndOthers(copies: string[]) {
    const images: ImageBlock[] = [];
    const shown: string[] = [];
    const others: string[] = [];
    const room = new ImageRoom(Attachments.IMAGES_IN_MESSAGE_BYTES);
    for (const copy of copies) {
      const type = await Attachments.imageType(copy);
      const size = type ? (await fs.promises.stat(copy)).size : 0;
      if (!type || !room.take(size)) {
        others.push(copy);
        continue;
      }
      const data = (await fs.promises.readFile(copy)).toString('base64');
      images.push({ type: 'image', source: { type: 'base64', media_type: type, data } });
      shown.push(copy);
    }
    return { images, shown, others };
  }

  // The type of image the file at path holds, by its first bytes (see IMAGE_KINDS), or
  // undefined for any other file.
  private static async imageType(file: string) {
    const handle = await fs.promises.open(file);
    try {
      const { buffer, bytesRead } = await handle.read(Buffer.alloc(12), 0, 12, 0);
      const head = buffer.subarray(0, bytesRead).toString('latin1');
      return Attachments.IMAGE_KINDS.find((kind) => kind.starts(head))?.type;
    } finally {
      await handle.close();
    }
  }

  // The prompt with the attached files' copies listed after it: the images the message
  // shows Claude (shown), then the other files (files), which it's told to read. Just the
  // lists when there's no text.
  private static withAttachments(prompt: string, files: string[], shown: string[] = []) {
    const list = (paths: string[]) => paths.map((each) => `- ${each}`).join('\n');
    const parts = prompt.trim() ? [prompt] : [];
    if (shown.length > 0) parts.push(`Attached images (shown above, saved at these paths):\n${list(shown)}`);
    if (files.length > 0) parts.push(`Attached files (read these files):\n${list(files)}`);
    return parts.join('\n\n');
  }
}
