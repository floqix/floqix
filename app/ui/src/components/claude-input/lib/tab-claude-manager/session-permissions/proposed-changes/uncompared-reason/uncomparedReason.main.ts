// Runs in the main process (see the top of main.ts): why a change that Claude asks to make
// wasn't compared with its file, as the chat says it (see ChangeNotes), with a class for each
// reason, which UncomparedReasons picks.
import type { Host } from '../../../../../../../lib/bridge.ts';

export abstract class UncomparedReason {
  // Why the file named name, on host or without one on the local machine, wasn't compared with
  // the change that a call of Claude's (input) makes to it.
  abstract reason(input: Record<string, unknown>, name: string, host?: Host): string;

  // What the chat says of the change: why it wasn't compared, and what its lines are instead
  // (shown).
  note(input: Record<string, unknown>, name: string, shown: string, host?: Host) {
    return `${this.reason(input, name, host)}, so ${shown}`;
  }
}
