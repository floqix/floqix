// A version of a skill or a plugin in the copies folder (see CopiesFolder), in a folder named for the
// hash of its files:
//
//   versions/3f9a2b5c7d1e4f60/
//     .files.json   the path of each of its files
//     pdf/          the copy, which has the name of the skill's folder, or the plugin's ID
//
// What it runs can leave more in its folder than it came with, such as the packages that a script of it
// installs, and that has to stay, as a claude that runs uses it. So only its own files say whether it's
// still as it was written, which .files.json lists.
import { lstatSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { CacheFolder } from '../../cache-folder/cacheFolder.ts';
import { CopyHash } from '../../copy-hash/copyHash.ts';
import { FolderFiles } from '../../folder-files/folderFiles.ts';
import type { CopiedFile } from '../../protocol/interfaces/CopiedFile.ts';
import type { CopyVersion } from '../../protocol/interfaces/CopyVersion.ts';
import type { FileData } from '../../protocol/interfaces/FileData.ts';
import { Replacement } from '../../replacement/replacement.ts';

export class StoredCopy {
  // How much of the hash names its folder, in hexadecimal digits, which is enough to tell any two apart.
  // Claude has the path in its context each time it uses the skill.
  private static readonly NAME_LENGTH = 16;

  // The copy itself.
  readonly folder: string;
  private readonly versions: CacheFolder;
  private readonly version: string;
  private readonly list: string;
  private readonly hash: string;

  // That of copy, in the folder versions.
  constructor(versions: CacheFolder, { name, hash }: CopyVersion) {
    this.versions = versions;
    this.version = path.join(versions.root, StoredCopy.folderName(hash));
    this.list = path.join(this.version, '.files.json');
    this.folder = path.join(this.version, name);
    this.hash = hash;
  }

  // Whether it's there. It's never there by halves (see write).
  isThere() {
    return Boolean(lstatSync(this.folder, { throwIfNoEntry: false })?.isDirectory());
  }

  // Whether it's there, with each of its files as it was written.
  async isIntact() {
    try {
      return CopyHash.ofFiles(await this.ownFiles()) === this.hash;
    } catch {
      // One of them isn't there, or the list isn't as Floqix wrote it.
      return false;
    }
  }

  // Writes it, in place of what's there. The list of its files goes first, and the copy then comes whole.
  async write(files: CopiedFile[]) {
    await fs.mkdir(this.version, { recursive: true });
    await Replacement.at(this.list, (to) => fs.writeFile(to, JSON.stringify(files.map((file) => file.path))));
    await Replacement.at(this.folder, (to) => FolderFiles.write(to, files));
  }

  // Has it count as used now (see CopiesFolder.deleteUnused).
  markUsed() {
    this.versions.markUsed(StoredCopy.folderName(this.hash));
  }

  // Its own files, as they are now.
  private async ownFiles() {
    // Floqix wrote the list itself (see write), and anything else in it fails as it's read.
    const paths = JSON.parse(await fs.readFile(this.list, 'utf8')) as string[];
    const files: FileData[] = [];
    // One at a time, as a system limits how many files a program has open at once.
    for (const file of paths) files.push({ path: file, data: await fs.readFile(path.join(this.folder, ...file.split('/')), 'base64') });
    return files;
  }

  // What the folder of the version with this hash is called.
  private static folderName(hash: string) {
    return hash.slice(0, StoredCopy.NAME_LENGTH);
  }
}
