// A folder of what can be made again, such as the copies of your skills on a host (see CopiesFolder),
// each in a folder of its own there: one that hasn't been used for 30 days is deleted. The time on it
// says when it last was.
import { utimesSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';

export class CacheFolder {
  // How long each stays once it was last used, in ms: 30 days.
  private static readonly KEPT_MS = 30 * 24 * 60 * 60 * 1000;

  // Where it is, which may not be there yet.
  readonly root: string;
  private readonly log: (message: string) => void;

  // The one at root. log is told what can't be deleted.
  constructor(root: string, log: (message: string) => void = () => {}) {
    this.root = root;
    this.log = log;
  }

  // Has the folder called name in it count as used now.
  markUsed(name: string) {
    const now = new Date();
    utimesSync(path.join(this.root, name), now, now);
  }

  // Deletes each folder in it that hasn't been used for a while.
  async deleteUnused() {
    const before = Date.now() - CacheFolder.KEPT_MS;
    for (const name of await fs.readdir(this.root).catch(() => [])) await this.deleteIfUnused(path.join(this.root, name), before);
  }

  // Deletes the folder at place if it was last used before then. What the links in it lead to stays (see
  // Folder).
  private async deleteIfUnused(place: string, before: number) {
    try {
      const { mtimeMs } = await fs.lstat(place);
      if (mtimeMs < before) await fs.rm(place, { recursive: true, force: true });
    } catch (error) {
      this.log(`couldn't delete ${place}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
