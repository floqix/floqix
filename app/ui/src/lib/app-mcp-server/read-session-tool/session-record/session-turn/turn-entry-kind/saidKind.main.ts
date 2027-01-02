// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: an entry that's something that was said, by you, by Claude or by the app (see
// TurnEntryKind).
import { TurnEntryKind } from './turnEntryKind.main.ts';

export class SaidKind extends TurnEntryKind {}
