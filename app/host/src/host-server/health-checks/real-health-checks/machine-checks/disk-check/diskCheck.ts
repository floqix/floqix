// Whether there's room on the disks of the folders that claude and the host server keep their
// files in, and whether a file can really be written there, which it tries only in those where
// the server writes files anyway.
import fs from 'node:fs/promises';
import path from 'node:path';
import type { HealthCheckResult } from '../../../../../protocol/interfaces/HealthCheckResult.ts';
import { Disk } from './disk.ts';
import { HealthCheck } from '../../healthCheck.ts';

export class DiskCheck extends HealthCheck {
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

  // Finds one thing for all the disks: what's wrong with one of them, or else how much is free on
  // the one with the least.
  async run(): Promise<HealthCheckResult[]> {
    try {
      const disks = (await Promise.all(this.folders.map((folder) => Disk.of(folder)))).filter((disk) => disk !== undefined);
      const results = disks.toSorted((one, other) => one.free - other.free).map((disk) => this.resultOf(disk));
      const lacking = results.find(({ problem }) => problem);
      if (lacking) return [lacking];
      await Promise.all(this.writable.map((folder) => DiskCheck.checkWriting(folder)));
      return [results[0] ?? { check: 'disk' }];
    } catch (error) {
      return [{ check: 'disk', problem: 'not-working', why: HealthCheck.whyOf(error) }];
    }
  }

  // How much is free on a disk, and what it has too little of, if anything.
  private resultOf({ folder, free, total, freeInodes }: Disk): HealthCheckResult {
    const room = { check: 'disk', folder, free, total } as const;
    if (free < this.leastFree) return { ...room, problem: 'low-space', why: `under ${Math.round(this.leastFree / 2 ** 20)} MB is free in ${folder}` };
    if (freeInodes < DiskCheck.LEAST_FREE_INODES) return { ...room, problem: 'low-inodes', why: `under 1% of the inodes are free in ${folder}` };
    return room;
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
      throw new Error(`couldn't write a file in ${folder}: ${HealthCheck.codeOf(error)}`);
    } finally {
      await fs.rm(file, { force: true });
    }
  }
}
