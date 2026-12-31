// The copies of folders in a project's .floqix folder (see FloqixFolder), its skills or its
// plugins: a folder with a folder in it for each copy, by the copy's name.
import fs from 'node:fs/promises';
import path from 'node:path';
import { FolderPaths } from '../folderPaths.ts';
import type { CopiedFile } from '../interfaces/CopiedFile.ts';
import type { FolderCopy } from '../interfaces/FolderCopy.ts';
import { Refusal } from '../refusal.ts';
import { Replacement } from './replacement.ts';

export class FolderCopies {
  // The folder the copies are in.
  readonly folder: string;

  constructor(folder: string) {
    this.folder = folder;
  }

  // The names of the copies, or none while the folder isn't there. A link counts as none, as
  // it's no copy.
  async names() {
    const entries = await fs.readdir(this.folder, { withFileTypes: true }).catch(() => []);
    const names = entries.filter((entry) => entry.isDirectory() && FolderPaths.isFolderName(entry.name)).map((entry) => entry.name);
    return names.sort();
  }

  // Writes a copy, in place of the one there by its name. Refuses one that would write anything
  // outside its own folder.
  async write({ name, files }: FolderCopy) {
    if (!FolderPaths.isFolderName(name)) throw new Refusal(`A copy can't be called ${JSON.stringify(name)}.`);
    const outside = files.find((file) => !FolderPaths.isFile(file.path));
    if (outside) throw new Refusal(`The copy of ${name} can't have a file at ${JSON.stringify(outside.path)}.`);
    await fs.mkdir(this.folder, { recursive: true });
    await Replacement.at(path.join(this.folder, name), async (to) => {
      await fs.mkdir(to);
      for (const file of files) await FolderCopies.writeFile(path.join(to, ...file.path.split('/')), file);
    });
  }

  private static async writeFile(to: string, { data, executable }: CopiedFile) {
    await fs.mkdir(path.dirname(to), { recursive: true });
    await fs.writeFile(to, Buffer.from(data, 'base64'), { mode: executable ? 0o755 : 0o644 });
  }
}
