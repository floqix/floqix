// Runs in the main process (see the top of main.ts): what the chat says of a change that Claude
// asks to make, where its lines don't say it themselves (see note in ProposedChange).
import type { Host } from '../../../../../../lib/bridge.ts';
import { HostUpdateWords } from '../../../../../../lib/hostUpdateWords.ts';
import type { ToolInput } from '../../../../../../lib/interfaces/ToolInput.ts';

// Why a change wasn't compared with its file: what kept the app from reading it, as a SessionFile
// says it (see TextFile), or that it doesn't hold what Claude's call is about (unmatched).
export type Uncompared = 'not-found' | 'too-big' | 'not-text' | 'unreadable' | 'outdated' | 'offline' | 'unmatched';

export class ChangeNotes {
  // Why the change that a call of Claude's (input) makes to the file named name, on host or without
  // one on the local machine, wasn't compared with it (why), and what its lines are instead.
  static uncompared(input: ToolInput, name: string, why: Uncompared, host?: Host) {
    const shown = ChangeNotes.shown(input);
    if (why === 'outdated' && host) return `${HostUpdateWords.tooOld(host, "compare Claude's changes with its files")} Until then, ${shown}`;
    return `${ChangeNotes.reason(input, name, why, host)}, so ${shown}`;
  }

  // Why a call of Claude's (input) changes no line of the file, whose text is text, or which isn't
  // there yet (text undefined).
  static unchanged(input: ToolInput, text?: string) {
    if (text === undefined) return 'The new file is empty.';
    if (input.notebook_path !== undefined) return "The cell's text stays as it is.";
    return typeof input.content === 'string' && input.content !== text ? "Only the file's line endings change." : 'The file already has exactly this text, so nothing changes.';
  }

  private static reason(input: ToolInput, name: string, why: Uncompared, host?: Host) {
    if (why === 'too-big') return `${name} is too big to compare`;
    if (why === 'not-text') return `${name} isn't a text file now`;
    if (why === 'unmatched') return `${name} doesn't have the ${input.notebook_path === undefined ? 'text that Claude replaces' : 'cell that Claude changes'}`;
    return `The app couldn't read ${name}${host ? ` on ${host.name}` : ''} to compare`;
  }

  // What the chat shows of a change that wasn't compared, by what Claude called the tool with.
  private static shown(input: ToolInput) {
    if (input.edit_mode === 'delete') return "the cell that Claude deletes can't be shown.";
    if (input.notebook_path !== undefined) return "this is Claude's whole version of the cell, not only what changes.";
    if (typeof input.content === 'string') return "this is Claude's whole version of the file, not only what changes.";
    return 'this shows what Claude replaces and with what, but not where in the file.';
  }
}
