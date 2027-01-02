// The copies of your skills and plugins on a host, which the claudes of every project there load them
// from. They're in a folder of Floqix's own, in the home folder, so that nothing is written in a
// project's:
//
//   ~/.floqix/copies/
//     CLAUDE.md               says not to change any of it
//     versions/<hash>/<name>  a version of a skill or a plugin (see StoredCopy)
//     links/<hash>            links to the skills that a claude loads, and to no other (see LinkedSkills)
//
// As a claude is about to start, the app asks which versions of what it's to load the folder lacks
// (missing), sends those (write), and names them all in start, whose claude gets the arguments that have
// it load them (argsToLoad). So yours are always as you have them, and what was changed in a copy goes.
//
// A version is never written over by another: once you change a skill, its new version goes beside the
// one before, which a claude that runs goes on using. One that no claude has started with for a while is
// deleted as the server starts (deleteUnused).
import fs from 'node:fs/promises';
import path from 'node:path';
import { CopyHash } from '../../copy-hash/copyHash.ts';
import { FolderLocks } from '../../folder-locks/folderLocks.ts';
import type { CopyVersion } from '../../protocol/interfaces/CopyVersion.ts';
import type { FolderCopy } from '../../protocol/interfaces/FolderCopy.ts';
import { LinkedSkills } from './linkedSkills.ts';
import { StoredCopy } from './storedCopy.ts';

export class CopiesFolder {
  // How long a copy stays once the last claude has started with it, in ms: 30 days.
  private static readonly KEPT_MS = 30 * 24 * 60 * 60 * 1000;

  // What its CLAUDE.md says, for whoever opens the folder.
  private static readonly NOTE = `# DO NOT modify this directory

Floqix updates it automatically, and any changes made here will be overwritten.

It holds copies of your skills and plugins.
`;

  private readonly root: string;
  private readonly versions: string;
  private readonly links: LinkedSkills;
  private readonly log: (message: string) => void;

  // The one at root, which is made once there's a copy to write in it. log is told what goes wrong.
  constructor(root: string, log: (message: string) => void = () => {}) {
    this.root = root;
    this.versions = path.join(root, 'versions');
    this.links = new LinkedSkills(path.join(root, 'links'));
    this.log = log;
  }

  // Those of copies that the folder doesn't have, or not as they were written.
  async missing(copies: CopyVersion[]) {
    const missing: CopyVersion[] = [];
    // One at a time, as a system limits how many files a program has open at once.
    for (const copy of copies) if (!(await this.stored(copy).isIntact())) missing.push(copy);
    return missing;
  }

  // Writes copy, unless the folder has it already, as it may when two claudes start at the same time.
  async write({ name, files }: FolderCopy) {
    const stored = this.stored({ name, hash: CopyHash.ofFiles(files) });
    await FolderLocks.withLock(stored.folder, async () => {
      if (await stored.isIntact()) return;
      await this.make();
      await stored.write(files);
    });
  }

  // The arguments that have a claude load skills and plugins, leaving out those that the folder
  // doesn't have.
  //
  // claude finds the skills through their links, and is given the whole folder too. Before Claude reads a
  // file that comes with a skill, claude looks at where the links on its path lead, and would otherwise
  // ask you. So it would for the links of a claude before it, whose path the conversation still has.
  argsToLoad(skills: CopyVersion[], plugins: CopyVersion[]) {
    const skillFolders = this.foldersToLoad(skills);
    return [
      ...(skillFolders.length > 0 ? ['--add-dir', this.links.folderWith(skillFolders), '--add-dir', this.root] : []),
      ...this.foldersToLoad(plugins).flatMap((folder) => ['--plugin-dir', folder]),
    ];
  }

  // Deletes the copies, and the links to them, that no claude has started with for a while. Only for
  // while no claude runs, as one that has run for that long may still use what it started with.
  async deleteUnused() {
    const before = Date.now() - CopiesFolder.KEPT_MS;
    for (const folder of [this.versions, this.links.root]) {
      for (const name of await fs.readdir(folder).catch(() => [])) await this.deleteIfUnused(path.join(folder, name), before);
    }
  }

  private async deleteIfUnused(place: string, before: number) {
    try {
      const { mtimeMs } = await fs.lstat(place);
      if (mtimeMs < before) await fs.rm(place, { recursive: true, force: true });
    } catch (error) {
      this.log(`couldn't delete ${place}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private stored(copy: CopyVersion) {
    return new StoredCopy(this.versions, copy);
  }

  // The folder of each of copies, leaving out those that aren't there, each of which counts as used from
  // now on.
  private foldersToLoad(copies: CopyVersion[]) {
    const there = copies.map((copy) => this.stored(copy)).filter((stored) => stored.isThere());
    for (const stored of there) stored.markUsed();
    return there.map(({ folder }) => folder);
  }

  // Makes the folder, which only the user can open, with its note, unless it's there.
  private async make() {
    await fs.mkdir(this.versions, { recursive: true, mode: 0o700 });
    await fs.writeFile(path.join(this.root, 'CLAUDE.md'), CopiesFolder.NOTE, { flag: 'wx' }).catch(() => {});
  }
}
