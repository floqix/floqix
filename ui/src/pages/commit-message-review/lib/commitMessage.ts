// A part of a commit's body, as CommitMessage.blocks reads it: a paragraph, its lines
// joined into one text; a list, each item's lines joined; or the trailers git keeps at
// its end, such as Co-Authored-By, each on its own line.
export type BodyBlock = { kind: 'paragraph'; text: string } | { kind: 'list'; items: string[] } | { kind: 'trailers'; lines: string[] };

// A commit's message, as git keeps it: its title, the first line, then a blank line and
// its body. git's convention wraps a body at 72 characters, which a panel narrower than
// that wraps again, leaving every other line short. So the demos can show the body with
// the lines of each paragraph joined, to wrap to the panel's width as any text does.
export class CommitMessage {
  // A line that starts an item of a list: a dash, a star or a bullet, or a number with a
  // full stop or a bracket, then a space.
  private static readonly LIST_ITEM = /^\s*(?:[-*•]|\d+[.)])\s+/;

  // A trailer, such as Co-Authored-By: Claude <noreply@anthropic.com>.
  private static readonly TRAILER = /^[A-Za-z][A-Za-z-]*: \S/;

  // message's first line, its title.
  static title(message: string) {
    return message.split('\n', 1)[0] ?? '';
  }

  // What comes after message's title, without the blank lines around it, or '' for none.
  static body(message: string) {
    return message.split('\n').slice(1).join('\n').replace(/^\s*\n/, '').trimEnd();
  }

  // Whether message's body says more than the trailers Claude Code adds to every commit.
  static hasMore(message: string) {
    return CommitMessage.blocks(CommitMessage.body(message)).some((block) => block.kind !== 'trailers');
  }

  // body in paragraphs, lists and trailers, as blank lines part them, with each
  // paragraph's lines, and each item's, joined with spaces.
  static blocks(body: string): BodyBlock[] {
    return body
      .split(/\n\s*\n/)
      .filter((part) => part.trim())
      .flatMap((part) => CommitMessage.blocksOf(part.split('\n')));
  }

  // The blocks of one part of a body (lines), between blank lines: its trailers, when
  // every line is one; otherwise its lists and paragraphs, a line that starts an item
  // starting a list, and an indented line after it going on with that item.
  private static blocksOf(lines: string[]): BodyBlock[] {
    if (lines.every((line) => CommitMessage.TRAILER.test(line))) return [{ kind: 'trailers', lines }];
    const blocks: BodyBlock[] = [];
    for (const line of lines) {
      const last = blocks.at(-1);
      if (CommitMessage.LIST_ITEM.test(line)) {
        const item = line.replace(CommitMessage.LIST_ITEM, '');
        if (last?.kind === 'list') last.items.push(item);
        else blocks.push({ kind: 'list', items: [item] });
      } else if (last?.kind === 'list' && /^\s/.test(line)) {
        last.items[last.items.length - 1] += ` ${line.trim()}`;
      } else if (last?.kind === 'paragraph') {
        last.text += ` ${line.trim()}`;
      } else {
        blocks.push({ kind: 'paragraph', text: line.trim() });
      }
    }
    return blocks;
  }
}
