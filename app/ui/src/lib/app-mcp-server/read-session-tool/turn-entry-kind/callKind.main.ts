// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: an entry that's a call of a tool, in words (see TurnEntryKind), of which Claude is
// given less than of what was said.
import { TurnEntryKind } from './turnEntryKind.main.ts';

export class CallKind extends TurnEntryKind {
  // How much of a call Claude is given, in characters.
  private static readonly MOST = 300;

  override kept(most: number) {
    return Math.min(most, CallKind.MOST);
  }
}
