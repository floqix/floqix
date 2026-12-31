// Puts a file or a folder where another was, whole: it's made beside its place first, in a
// folder of its own, and only then moved there. So a copy that's interrupted, as when the app
// quits meanwhile, is never there by halves, and a link in its place, as a repository from
// elsewhere can have, is replaced rather than followed. Or it puts nothing there (remove), in the
// same way.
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

  // The codes of the errors that Windows refuses it with, and of the one for nothing being there
  // to move.
  private static readonly REFUSED = ['EACCES', 'EBUSY', 'EPERM'];
  private static readonly NOTHING_THERE = ['ENOENT'];

  // Has make make a file or a folder at the path it's given, and puts it at place, in place of
  // what's there, if anything, which stays when the new one can't be put there.
  static async at(place: string, make: (to: string) => Promise<void>) {
    await Replacement.beside(place, async (partial) => {
      const made = path.join(partial, 'new');
      const old = path.join(partial, 'old');
      await make(made);
      await Replacement.moveIfThere(place, old);
      await Replacement.move(made, place).catch(async (error: unknown) => {
        await Replacement.moveIfThere(old, place).catch(() => {});
        throw error;
      });
    });
  }

  // Deletes what's at place, if anything.
  static async remove(place: string) {
    await Replacement.beside(place, (partial) => Replacement.moveIfThere(place, path.join(partial, 'old')));
  }

  // Has work done with a folder of its own beside place (partial), which goes once it's done, with
  // what's in it.
  private static async beside(place: string, work: (partial: string) => Promise<void>) {
    const partial = await fs.mkdtemp(path.join(path.dirname(place), Replacement.PARTIAL));
    try {
      await work(partial);
    } finally {
      await fs.rm(partial, { recursive: true, force: true, maxRetries: 10 }).catch(() => {});
    }
  }

  // Moves what's at from to to, a link that leads nowhere too. There may be nothing there, or no
  // longer, as when two copies of the app on one machine replace it at the same time.
  private static async moveIfThere(from: string, to: string) {
    try {
      await Replacement.move(from, to);
    } catch (error) {
      if (!Replacement.hasCode(error, Replacement.NOTHING_THERE)) throw error;
    }
  }

  private static async move(from: string, to: string) {
    for (const wait of Replacement.WAITS_MS) {
      try {
        return await fs.rename(from, to);
      } catch (error) {
        if (!Replacement.hasCode(error, Replacement.REFUSED)) throw error;
      }
      await sleep(wait);
    }
    return fs.rename(from, to);
  }

  private static hasCode(error: unknown, codes: string[]) {
    return error instanceof Error && 'code' in error && codes.includes(String(error.code));
  }
}
