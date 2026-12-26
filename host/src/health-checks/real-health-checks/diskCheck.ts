// Whether there's room on the disks of the folders that claude and the host server keep their
// files in, and whether a file can really be written there, which it tries only in those where
// the server writes files anyway.
import fs from 'node:fs/promises';
import path from 'node:path';
import { HealthCheck } from './healthCheck.ts';

export class DiskCheck extends HealthCheck {
  protected readonly name = 'disk';

  // The least that has to be free on a disk, in bytes: 1 GB, as claude and the commands it runs
  // can write that much within minutes.
  private static readonly LEAST_FREE = 2 ** 30;

  // The least of its inodes that has to be free, 1 in 100, as a disk with none left takes no new
  // file, however much room it has.
  private static readonly LEAST_FREE_INODES = 0.01;

  // What it writes to try a folder.
  private static readonly TEXT = 'A health check of the host server.\n';

  private readonly folders: string[];
  private readonly writable: string[];
  private readonly leastFree: number;

  // Checks the room in each of folders, and writing a file in each of writable.
  constructor(folders: string[], writable: string[], leastFree = DiskCheck.LEAST_FREE) {
    super();
    this.folders = folders;
    this.writable = writable;
    this.leastFree = leastFree;
  }

  protected async run() {
    await Promise.all([...this.folders.map((folder) => this.checkRoom(folder)), ...this.writable.map((folder) => DiskCheck.checkWriting(folder))]);
  }

  // Rejects when too little is free on the disk that folder is on.
  private async checkRoom(folder: string) {
    const disk = await DiskCheck.diskOf(folder);
    // Some file systems, such as one that's another machine's, don't say how big they are, and
    // some, such as Windows', have no inodes.
    if (!disk || disk.blocks === 0) return;
    if (disk.bavail * disk.bsize < this.leastFree) throw new Error(`under ${Math.round(this.leastFree / 2 ** 20)} MB is free in ${folder}`);
    if (disk.files > 0 && disk.ffree / disk.files < DiskCheck.LEAST_FREE_INODES) throw new Error(`under 1% of the inodes are free in ${folder}`);
  }

  // The disk that folder is on, or undefined while there's no such folder, as claude makes its
  // own the first time it runs.
  private static async diskOf(folder: string) {
    try {
      return await fs.statfs(folder);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
      throw error;
    }
  }

  // Rejects when a file can't be written to the disk in folder, or doesn't hold what was
  // written. It leaves no file behind.
  private static async checkWriting(folder: string) {
    const file = path.join(folder, `.floqix-health-${process.pid}`);
    try {
      await fs.writeFile(file, DiskCheck.TEXT, { flush: true });
      if ((await fs.readFile(file, 'utf8')) !== DiskCheck.TEXT) throw new Error('it holds something else');
    } catch (error) {
      // Node's own message has the file's name, which is another each time.
      const { code, message } = error as NodeJS.ErrnoException;
      throw new Error(`couldn't write a file in ${folder}: ${code ?? message}`);
    } finally {
      await fs.rm(file, { force: true });
    }
  }
}
