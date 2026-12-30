// Puts a file or a folder where another was, whole: it's made beside its place first, in a
// folder of its own, and only then moved there. So a copy that's interrupted, as when the app
// quits meanwhile, is never there by halves, and a link in its place, as a repository from
// elsewhere can have, is replaced rather than followed.
import fs from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

export class Replacement {
  // How the name of the folder that it's made in starts.
  private static readonly PARTIAL = '.partial-';

  // How long to wait before each further attempt at a move, in ms. Windows refuses to move a
  // folder while another program has a file in it open, as its virus scanner has just after the
  // file was written.
  private static readonly WAITS_MS = [50, 100, 200, 400, 800];

  // The codes of the errors that Windows refuses it with.
  private static readonly REFUSED = new Set(['EACCES', 'EBUSY', 'EPERM']);

  // Has make make a file or a folder at the path it's given, and puts it at place, in place of
  // what's there, if anything.
  static async at(place: string, make: (to: string) => Promise<void>) {
    const partial = await fs.mkdtemp(path.join(path.dirname(place), Replacement.PARTIAL));
    const made = path.join(partial, 'new');
    try {
      await make(made);
      if (await Replacement.isThere(place)) await Replacement.move(place, path.join(partial, 'old'));
      await Replacement.move(made, place);
    } finally {
      await fs.rm(partial, { recursive: true, force: true, maxRetries: 10 }).catch(() => {});
    }
  }

  // Whether there's anything at place, a link that leads nowhere too.
  private static async isThere(place: string) {
    return (await fs.lstat(place).catch(() => undefined)) !== undefined;
  }

  private static async move(from: string, to: string) {
    for (const wait of Replacement.WAITS_MS) {
      try {
        return await fs.rename(from, to);
      } catch (error) {
        if (!(error instanceof Error && 'code' in error && Replacement.REFUSED.has(String(error.code)))) throw error;
      }
      await sleep(wait);
    }
    return fs.rename(from, to);
  }
}
