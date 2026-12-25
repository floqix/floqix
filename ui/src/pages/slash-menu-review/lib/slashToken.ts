// The slash command being typed at the cursor: a slash at the start of the message or
// after a space, then letters up to the cursor with no space or slash among them, so a
// path such as /etc/hosts closes the menu. start and end are where it is in the text,
// query what's typed after the slash, and first whether it starts the message, where
// Claude Code runs it, rather than only completing its name.
export class SlashToken {
  private static readonly BEFORE_CURSOR = /(^|\s)\/([^\s/]*)$/;

  static at(text: string, cursor: number) {
    const found = SlashToken.BEFORE_CURSOR.exec(text.slice(0, cursor));
    if (!found) return undefined;
    const start = found.index + found[1].length;
    const after = /^[^\s]*/.exec(text.slice(cursor))?.[0] ?? '';
    if (after.includes('/')) return undefined;
    return { start, end: cursor + after.length, query: found[2], first: text.slice(0, start).trim() === '' };
  }
}
