// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the hash of each of your skills' and plugins' folders, which tells its version from the
// others (see CopyVersion). All the files in a folder have to be read for its hash, which takes a
// while, so that's only done again once one of them has changed.
import { CopyHash } from '../../../../../../host/src/copy-hash/copyHash.ts';
import { FolderFiles } from '../../../../../../host/src/folder-files/folderFiles.ts';
import type { FolderHash } from './interfaces/FolderHash.main.ts';

export class FolderHashes {
  // The last hash of each folder, by the folder's path.
  private readonly known = new Map<string, FolderHash>();
  // The last folder that was to be read, which the next one waits for.
  private reading: Promise<unknown> = Promise.resolve();

  // The hash of the files in folder, as they are now. Rejects when they can't be copied, with why.
  async of(folder: string) {
    // Before they're read, so that a file which changes meanwhile has them read again the next time.
    const stamp = await FolderFiles.stamp(folder);
    const known = this.known.get(folder);
    if (known?.stamp === stamp) return known.hash;
    const hash = await this.read(folder);
    this.known.set(folder, { stamp, hash });
    return hash;
  }

  // Reads the files in folder for their hash, once those of the folder before have been, as each
  // folder's are all in memory meanwhile.
  private read(folder: string) {
    const hashed = this.reading.then(async () => CopyHash.ofFiles(await FolderFiles.read(folder)));
    this.reading = hashed.catch(() => undefined);
    return hashed;
  }
}
