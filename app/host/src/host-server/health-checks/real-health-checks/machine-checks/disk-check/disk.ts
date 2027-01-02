// The disk that a folder is on, as its file system says: how much of it is free, and how big it
// is.
import type { StatsFs } from 'node:fs';
import fs from 'node:fs/promises';

export class Disk {
  // The folder it was asked for.
  readonly folder: string;
  // How much can still be written to it, and how big it is, in bytes.
  readonly free: number;
  readonly total: number;
  // The share of its inodes that's free, from 0 to 1. A disk without them, such as Windows', never
  // runs out.
  readonly freeInodes: number;

  private constructor(folder: string, { bavail, blocks, frsize, ffree, files }: StatsFs) {
    this.folder = folder;
    this.free = bavail * frsize;
    this.total = blocks * frsize;
    this.freeInodes = files > 0 ? ffree / files : 1;
  }

  // The one that folder is on, or undefined while there's no such folder, as claude makes its own
  // the first time it runs, or when its file system doesn't say how big it is, as one that's
  // another machine's may not.
  static async of(folder: string) {
    try {
      const stats = await fs.statfs(folder);
      return stats.blocks > 0 ? new Disk(folder, stats) : undefined;
    } catch (error) {
      // Node's file functions reject with this kind of error.
      const { code, message } = error as NodeJS.ErrnoException;
      if (code === 'ENOENT') return undefined;
      throw new Error(`couldn't read how much is free in ${folder}: ${code ?? message}`);
    }
  }
}
