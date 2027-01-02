// The copies of folders in a project's .floqix folder (see FloqixFolder), its skills or its
// plugins: a folder with a folder in it for each copy, by the copy's name.
import { lstatSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { CopyHash } from '../copy-hash/copyHash.ts';
import { FolderFiles } from '../folder-files/folderFiles.ts';
import { FolderPaths } from '../folder-paths/folderPaths.ts';
import type { FolderCopy } from '../protocol/interfaces/FolderCopy.ts';
import type { HashedCopy } from '../protocol/interfaces/HashedCopy.ts';
import { Refusal } from '../refusal/refusal.ts';
import { Replacement } from '../replacement/replacement.ts';

export class FolderCopies {
  // The folder the copies are in.
  readonly folder: string;

  // The ID of the copy called name (see CopyIds).
  private readonly idOf: (name: string) => string;

  constructor(folder: string, idOf: (name: string) => string) {
    this.folder = folder;
    this.idOf = idOf;
  }

  // The names of the copies, or none while the folder isn't there. A link counts as none, as
  // it's no copy.
  async names() {
    const entries = await fs.readdir(this.folder, { withFileTypes: true }).catch(() => []);
    const names = entries.filter((entry) => entry.isDirectory() && FolderPaths.isFolderName(entry.name)).map((entry) => entry.name);
    return names.sort();
  }

  // Each copy whose ID is in ids, as it is now, without the hash of one whose files can't all be
  // read, as Floqix didn't write it so.
  async found(ids: string[]) {
    const found: HashedCopy[] = [];
    // One at a time, as a system limits how many files an app has open at once.
    for (const name of (await this.names()).filter((each) => ids.includes(this.idOf(each)))) {
      const files = await FolderFiles.read(path.join(this.folder, name)).catch(() => undefined);
      found.push({ id: this.idOf(name), ...(files && { hash: CopyHash.ofFiles(files) }) });
    }
    return found;
  }

  // Writes a copy, in place of the one there by its name. Refuses one that would write anything
  // outside its own folder.
  async write({ name, files }: FolderCopy) {
    if (!FolderPaths.isFolderName(name)) throw new Refusal(`A copy can't be called ${JSON.stringify(name)}.`);
    await fs.mkdir(this.folder, { recursive: true });
    await Replacement.at(path.join(this.folder, name), (to) => FolderFiles.write(to, files));
  }

  // Deletes the copy with the ID id, if there is one.
  async remove(id: string) {
    const name = (await this.names()).find((each) => this.idOf(each) === id);
    if (name !== undefined) await Replacement.remove(path.join(this.folder, name));
  }

  // The folder of each copy that's called one of names, leaving out those that aren't there.
  foldersOf(names: string[]) {
    const folders = names.filter(FolderPaths.isFolderName).map((name) => path.join(this.folder, name));
    return folders.filter((folder) => lstatSync(folder, { throwIfNoEntry: false })?.isDirectory());
  }
}
