// Runs in the main process (see the top of main.ts): the reason a change wasn't compared with
// its file (see UncomparedReason), from why the file couldn't be read, as TextFiles and a host
// server say it (unavailable): 'too-big', 'not-text', 'outdated' for a host server too old to
// read it, and any other, such as 'unreadable', 'not-found' or 'offline', as a file the app
// couldn't read.
import { NotTextFile } from './notTextFile.main.ts';
import { OutdatedHost } from './outdatedHost.main.ts';
import { TooBigFile } from './tooBigFile.main.ts';
import type { UncomparedReason } from './uncomparedReason.main.ts';
import { UnmatchedFile } from './unmatchedFile.main.ts';
import { UnreadFile } from './unreadFile.main.ts';

export class UncomparedReasons {
  // The file doesn't hold what Claude's call is about, and the app couldn't read it.
  static readonly UNMATCHED: UncomparedReason = new UnmatchedFile();
  static readonly UNREAD: UncomparedReason = new UnreadFile();

  private static readonly BY_UNAVAILABLE = new Map<string, UncomparedReason>([
    ['too-big', new TooBigFile()],
    ['not-text', new NotTextFile()],
    ['outdated', new OutdatedHost()],
  ]);

  static of(unavailable = '') {
    return UncomparedReasons.BY_UNAVAILABLE.get(unavailable) ?? UncomparedReasons.UNREAD;
  }
}
