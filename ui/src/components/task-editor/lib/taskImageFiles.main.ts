// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the app's own copies of the images you add to tasks, in a folder of its data
// folder. A task may wait for weeks before Claude starts on it, so its images can't stay in
// the system's temporary folder, as one pasted into a chat does until its message goes, nor
// depend on the file you picked staying where it was.
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { SavedTabs } from '../../../lib/bridge.ts';
import { ImageKinds } from '../../../lib/imageKinds.main.ts';

export class TaskImageFiles {
  // An image's path from the folder: a folder of its own, named by a UUID, and in it the
  // image, named for its kind.
  private static readonly IMAGE = /^[0-9a-f-]{36}[\\/]image\.(?:png|jpg|gif|webp)$/;

  // How long an image that no task has is kept, in ms: a day, as one just added is saved
  // here a moment before its task is.
  private static readonly KEEP_UNUSED_MS = 24 * 60 * 60 * 1000;

  private readonly folder: string;

  // The images kept in folder.
  constructor(folder: string) {
    this.folder = folder;
  }

  // Saves an image, from its bytes, and resolves with its path. Rejects with what went
  // wrong, such as a file that isn't an image Claude can see, whatever its name says.
  async save(bytes: Uint8Array) {
    if (!ArrayBuffer.isView(bytes)) throw new Error("the app couldn't read it");
    const kind = ImageKinds.ofBytes(bytes);
    if (!kind) throw new Error("it isn't a PNG, JPEG, GIF or WebP image");
    const folder = path.join(this.folder, crypto.randomUUID());
    await fs.mkdir(folder, { recursive: true });
    const saved = path.join(folder, `image${kind.ext}`);
    await fs.writeFile(saved, bytes);
    return saved;
  }

  // The bytes of the image at file, or undefined when it's gone, or when file, which comes
  // from the page, isn't one of the images kept here, as nothing else is read.
  async read(file: unknown): Promise<Uint8Array | undefined> {
    if (typeof file !== 'string' || !TaskImageFiles.IMAGE.test(path.relative(this.folder, file))) return undefined;
    try {
      return await fs.readFile(file);
    } catch {
      return undefined;
    }
  }

  // Deletes the images that none of the saved tasks, nor the one you're writing, has any
  // more, as when you've deleted the task. Without saved tasks to go by, as when they
  // couldn't be read, all of them stay.
  async deleteUnused(saved: SavedTabs | undefined) {
    if (!Array.isArray(saved?.tasks)) return;
    const used = new Set([...saved.tasks, saved.taskDraft].flatMap((task) => task?.images ?? []).map((image) => path.basename(path.dirname(image.path))));
    const folders = await fs.readdir(this.folder).catch((): string[] => []);
    for (const name of folders.filter((each) => !used.has(each))) {
      const folder = path.join(this.folder, name);
      const { mtimeMs } = await fs.stat(folder);
      if (Date.now() - mtimeMs > TaskImageFiles.KEEP_UNUSED_MS) await fs.rm(folder, { recursive: true, force: true });
    }
  }
}
