import type { TypedCommand } from './interfaces/TypedCommand.ts';

// The slash command being typed at the cursor in the text box, for its menu (see
// SlashMenu): a slash at the start of the message or after a space or a line break, then
// what's typed up to the cursor, with no space or slash in it, so a path such as /etc/hosts
// isn't one. Claude Code runs only a command that starts the message, but completes a
// name typed anywhere, as its own menu does.
export class SlashToken {
  private static readonly BEFORE_CURSOR = /(^|\s)\/([^\s/]*)$/;
  private static readonly AFTER_CURSOR = /^\S*/;

  // The command being typed in text at cursor, or undefined when there's none.
  static at(text: string, cursor: number) {
    const found = SlashToken.BEFORE_CURSOR.exec(text.slice(0, cursor));
    if (!found) return undefined;
    const after = SlashToken.AFTER_CURSOR.exec(text.slice(cursor))?.[0] ?? '';
    if (after.includes('/')) return undefined;
    const start = found.index + found[1].length;
    const command: TypedCommand = { start, end: cursor + after.length, query: found[2], first: text.slice(0, start).trim() === '' };
    return command;
  }
}
