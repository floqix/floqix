import { Attachments } from '@/components/claude-input/lib/attachments/attachments';
import type { SavedPaste, SentFile } from '@/lib/bridge';
import type { AttachedFile } from '@/lib/interfaces/AttachedFile';

// The files attached to the message you're writing in the text box (see TextBox), each
// with the box's own ID for it and, for an image, its thumbnail (preview, an object URL):
// made from the files you pick or drop, and from an image pasted from the clipboard once
// it's saved to disk; handed over as a message carries them; and let go of as they're
// taken off. Only files on disk attach, each once.
export class MessageFiles {
  // Whether a drag carries files, the only drag the box takes: text dragged into it goes
  // into it as usual.
  static isFileDrag(data: DataTransfer): boolean {
    return data.types.includes('Files');
  }

  // The files in a drop. A folder in it is left out: only files attach.
  static dropped(data: DataTransfer): File[] {
    return Array.from(data.items)
      .filter((item) => item.kind === 'file' && !item.webkitGetAsEntry()?.isDirectory)
      .map((item) => item.getAsFile())
      .filter((file) => file !== null);
  }

  // The files picked or dropped (picked, File objects) as the box attaches them, beside
  // those it has already (attached): leaving out any already attached and any that
  // aren't on disk, such as text dragged from a web page.
  static fromPicked(picked: File[], attached: AttachedFile[]): AttachedFile[] {
    const added: AttachedFile[] = [];
    for (const file of picked) {
      const path = window.files.pathOf(file);
      if (!path || [...attached, ...added].some((each) => each.path === path)) continue;
      const preview = Attachments.isImageFile(file.name) ? URL.createObjectURL(file) : undefined;
      added.push({ id: crypto.randomUUID(), name: file.name, size: file.size, path, preview });
    }
    return added;
  }

  // The files pasted (pasted) that aren't on disk: images from the clipboard, such as a
  // screenshot, which attach once they're saved there (see saveImage).
  static notOnDisk(pasted: File[]): File[] {
    return pasted.filter((file) => !window.files.pathOf(file));
  }

  // Saves an image pasted from the clipboard to disk (see window.files.savePasted), and
  // gives it as the box attaches it, from there, as a dropped file. When it can't be
  // saved, the console says why, and it gives undefined.
  static async saveImage(image: File): Promise<AttachedFile | undefined> {
    let saved: SavedPaste;
    try {
      saved = await window.files.savePasted(image);
    } catch (error) {
      saved = { error: error instanceof Error ? error.message : String(error) };
    }
    if (saved.error !== undefined) {
      console.error(`Couldn't attach the pasted ${image.name}: ${saved.error}`);
      return undefined;
    }
    return { id: crypto.randomUUID(), name: saved.name, size: image.size, path: saved.path, preview: URL.createObjectURL(image) };
  }

  // A queued message's files (files) as the box holds them while you edit it: marked
  // queued, as each one's thumbnail is the queued message's, so taking it off mustn't throw
  // the thumbnail away (see release).
  static forEditing(files: SentFile[]): AttachedFile[] {
    return MessageFiles.attached(files).map((file) => ({ ...file, queued: true }));
  }

  // A message's files (files) as the box attaches them, each with an ID of the box's own.
  static attached(files: SentFile[]): AttachedFile[] {
    return files.map((file) => ({ ...file, id: crypto.randomUUID() }));
  }

  // The files as a message carries them: without the box's own ID for each.
  static asSent(files: AttachedFile[]): SentFile[] {
    return files.map(({ name, size, path, preview }) => ({ name, size, path, preview }));
  }

  // Lets go of an image's thumbnail as it's taken off the message, unless it's a queued
  // message's, which still shows it.
  static release(file: AttachedFile) {
    if (file.preview && !file.queued) URL.revokeObjectURL(file.preview);
  }
}
