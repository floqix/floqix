// Runs in the main process (see the top of main.ts): what the chat says of a change that Claude
// asks to make, where its lines don't say it themselves (see note in ProposedChange).
import type { Host } from '../../../../../../../lib/bridge.ts';
import type { UncomparedReason } from './uncompared-reason/uncomparedReason.main.ts';
import type { ToolInput } from '../../../../../../../lib/interfaces/ToolInput.ts';

export class ChangeNotes {
  // Why the change that a call of Claude's (input) makes to the file named name, on host or without
  // one on the local machine, wasn't compared with it (why), and what its lines are instead.
  static uncompared(input: ToolInput, name: string, why: UncomparedReason, host?: Host) {
    return why.note(input, name, ChangeNotes.shown(input), host);
  }

  // Why a call of Claude's (input) changes no line of the file, whose text is text, or which isn't
  // there yet (text undefined).
  static unchanged(input: ToolInput, text?: string) {
    if (text === undefined) return 'The new file is empty.';
    if (input.notebook_path !== undefined) return "The cell's text stays as it is.";
    return typeof input.content === 'string' && input.content !== text ? "Only the file's line endings change." : 'The file already has exactly this text, so nothing changes.';
  }


  // What the chat shows of a change that wasn't compared, by what Claude called the tool with.
  private static shown(input: ToolInput) {
    if (input.edit_mode === 'delete') return "the cell that Claude deletes can't be shown.";
    if (input.notebook_path !== undefined) return "this is Claude's whole version of the cell, not only what changes.";
    if (typeof input.content === 'string') return "this is Claude's whole version of the file, not only what changes.";
    return 'this shows what Claude replaces and with what, but not where in the file.';
  }
}
