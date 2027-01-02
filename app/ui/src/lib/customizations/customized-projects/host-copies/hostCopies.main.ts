// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the copies of your skills and plugins that a host keeps for the claudes there to load (see
// CopiesFolder in app/host/src/host-server/copies-folder/), as far as the app knows of them. Each time a
// claude is to start there, the app asks the host which of those it's to load the host lacks, in the
// version that you have now, and sends them (bring).
import { CopyHash } from '../../../../../../host/src/copy-hash/copyHash.ts';
import { FolderFiles } from '../../../../../../host/src/folder-files/folderFiles.ts';
import type { CopyVersion } from '../../../../../../host/src/protocol/interfaces/CopyVersion.ts';
import type { HostClient } from '../../../host-clients/host-client/hostClient.main.ts';
import type { CopiableFolder } from '../added-customizations/interfaces/CopiableFolder.main.ts';

export class HostCopies {
  private readonly host: HostClient;
  // Whether the host has each version that the app has asked it about, by its key (see keyOf).
  private readonly found = new Map<string, boolean>();
  // What's being sent, by its key, each until the host has it or couldn't be given it, and the last of
  // it, which what's to be sent next waits for.
  private readonly underWay = new Map<string, Promise<void>>();
  private lastSent: Promise<void> = Promise.resolve();

  // Those on the host that host is the app's client of.
  constructor(host: HostClient) {
    this.host = host;
  }

  // Whether the host keeps any, or undefined until the app knows (see HostClient.keepsCopies).
  areKept() {
    return this.host.keepsCopies();
  }

  // Sends the host a copy of each of folders that it lacks, and resolves once that's done. One that
  // couldn't be sent is logged, for the claude to start without it, and sent the next time it's to be
  // brought.
  async bring(folders: CopiableFolder[]) {
    if (!this.areKept() || folders.length === 0) return;
    const missing = await this.missing(folders);
    // They're all under way before the first one is sent, for isHeldUp to say so of each.
    for (const folder of missing) this.send(folder);
    await Promise.all(folders.map((folder) => this.underWay.get(HostCopies.keyOf(folder))));
  }

  // Whether the host has a copy of folder in this version.
  has(folder: CopiableFolder) {
    return this.found.get(HostCopies.keyOf(folder)) === true;
  }

  // Whether the host lacks that copy though the app has asked about it: it's still being sent, or
  // couldn't be.
  isHeldUp(folder: CopiableFolder) {
    return this.found.get(HostCopies.keyOf(folder)) === false;
  }

  // Those of folders that the host says it lacks. Where it can't say, what it's known to have counts as
  // there, and the rest as held up.
  private async missing(folders: CopiableFolder[]) {
    try {
      const missing = await this.host.missingCopies(folders.map(({ name, hash }) => ({ name, hash })));
      const keys = new Set(missing.map(HostCopies.keyOf));
      for (const folder of folders) this.found.set(HostCopies.keyOf(folder), !keys.has(HostCopies.keyOf(folder)));
      return folders.filter((folder) => this.isHeldUp(folder));
    } catch (error) {
      for (const folder of folders) if (!this.has(folder)) this.found.set(HostCopies.keyOf(folder), false);
      this.log(`Couldn't ask ${this.host.host.name} which copies it has`, error);
      return [];
    }
  }

  // Sends a copy of folder once those before it have been, as all its files are in memory meanwhile,
  // unless it's being sent already, for another claude.
  private send(folder: CopiableFolder) {
    const key = HostCopies.keyOf(folder);
    if (this.underWay.has(key)) return;
    this.lastSent = this.lastSent.then(() => this.write(folder)).finally(() => this.underWay.delete(key));
    this.underWay.set(key, this.lastSent);
  }

  // Has the host write a copy of folder. When a file in it has changed since its hash was worked out,
  // the copy is of another version, and the host still lacks this one.
  private async write(folder: CopiableFolder) {
    try {
      const files = await FolderFiles.read(folder.path);
      await this.host.writeCopy({ name: folder.name, files });
      if (CopyHash.ofFiles(files) === folder.hash) this.found.set(HostCopies.keyOf(folder), true);
    } catch (error) {
      this.log(`Couldn't copy ${folder.name} to ${this.host.host.name}`, error);
    }
  }

  // Logs what went wrong, unless it's that the app can no longer reach the host: a claude then starts
  // there only once it can, and has its copies brought again.
  private log(problem: string, error: unknown) {
    if (this.host.status() === 'connected') console.error(`${problem}: ${error instanceof Error ? error.message : String(error)}`);
  }

  // What tells a version of a skill or a plugin from all others.
  private static keyOf({ name, hash }: CopyVersion) {
    return `${hash}/${name}`;
  }
}
