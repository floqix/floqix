// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: an entry that's what Claude wrote between its tool calls, on the way to its answer
// (see TurnEntryKind).
import { TurnEntryKind } from './turnEntryKind.main.ts';

export class NoteKind extends TurnEntryKind {}
