// Has what's done in a folder done one thing at a time, however many ask for it and whichever path
// each has for it, so that no two write the same file at once, and none reads what another is
// halfway through writing. Two apps that are connected to one host both ask its server, and one
// app can have a project twice, as on a host that it reaches at two addresses. It holds back only
// what its own process does, not another copy of the app on the same machine.
import fs from 'node:fs/promises';
import path from 'node:path';

export class FolderLocks {
  // What was asked for last in each folder, by the folder's real path, which the next waits for.
  // It resolves once that's done, however it went.
  private static readonly last = new Map<string, Promise<void>>();

  // What run comes to, which starts once all that was asked for in folder before it is done.
  static async withLock<T>(folder: string, run: () => Promise<T>) {
    const key = await fs.realpath(folder).catch(() => path.resolve(folder));
    const done = (FolderLocks.last.get(key) ?? Promise.resolve()).then(run);
    const settled = done.then(
      () => {},
      () => {},
    );
    FolderLocks.last.set(key, settled);
    void settled.then(() => {
      if (FolderLocks.last.get(key) === settled) FolderLocks.last.delete(key);
    });
    return done;
  }
}
