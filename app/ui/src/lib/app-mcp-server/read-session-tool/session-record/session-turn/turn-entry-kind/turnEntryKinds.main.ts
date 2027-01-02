// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every kind of entry in a turn of a session's conversation (see TurnEntryKind).
import { CallKind } from './callKind.main.ts';
import { NoteKind } from './noteKind.main.ts';
import { SaidKind } from './saidKind.main.ts';

export class TurnEntryKinds {
  static readonly SAID = new SaidKind();
  static readonly NOTE = new NoteKind();
  static readonly CALL = new CallKind();
}
