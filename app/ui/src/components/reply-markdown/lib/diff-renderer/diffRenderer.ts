// Words' renderer for a diff in one of Claude's replies: a code block marked diff,
// udiff or patch (see ReplyMarkdown.tsx). As the user asked, it's drawn in place of the
// code block as the app draws a change Claude made to a file (see Diff, in claude-input's
// components/Diff.tsx): each added line on a faint green band with a green +, and each
// removed one on a faint red band with a red -. Its look is in ReplyMarkdown.css.
import type { createHighlightsPlugin } from '@pierre/words/highlights';
import { AddedDiffLine } from './addedDiffLine.ts';
import { ContextDiffLine } from './contextDiffLine.ts';
import { RemovedDiffLine } from './removedDiffLine.ts';

// What Words hands a plugin about a code block: its code, its language, the rest of its
// fence's label, and whether it's still being written. Words doesn't name the type.
type CodeOptions = Parameters<ReturnType<typeof createHighlightsPlugin>['highlight']>[0];

export class DiffRenderer {
  // One of each kind of line, which every diff's lines share.
  private static readonly ADDED = new AddedDiffLine();
  private static readonly REMOVED = new RemovedDiffLine();
  private static readonly CONTEXT = new ContextDiffLine();

  // Characters that mean something in HTML, and the entities that stand for them. Words
  // puts what a renderer returns into the page as it is, so the diff's text is escaped.
  private static readonly ENTITIES = new Map([
    ['&', '&amp;'],
    ['<', '&lt;'],
    ['>', '&gt;'],
    ['"', '&quot;'],
    ["'", '&#39;'],
  ]);

  // The renderer, for Words' renderers: the languages it draws, and how (see render).
  static readonly renderer = { language: ['diff', 'udiff', 'patch'], render: (options: CodeOptions) => DiffRenderer.render(options) };

  // What each of a diff's lines is: added for one that starts with +, removed for one
  // that starts with -, and context for the rest, such as an unchanged line, a hunk's @@
  // line, and the lines git diff prints about each file. Those include the file's ---
  // and +++ lines, which aren't taken for a removed line and an added one.
  static diffLineKinds(lines: string[]) {
    return lines.map((line, index) => {
      if (DiffRenderer.isFileLine(lines, index)) return DiffRenderer.CONTEXT;
      if (line.startsWith('+')) return DiffRenderer.ADDED;
      if (line.startsWith('-')) return DiffRenderer.REMOVED;
      return DiffRenderer.CONTEXT;
    });
  }

  // Whether the line at index in lines is one of the --- and +++ lines git diff prints
  // about a file, which come as a pair just before its first @@ line.
  private static isFileLine(lines: string[], index: number) {
    const line = lines[index];
    return (
      (line.startsWith('--- ') && lines[index + 1]?.startsWith('+++ ') && lines[index + 2]?.startsWith('@@')) ||
      (line.startsWith('+++ ') && lines[index - 1]?.startsWith('--- ') && lines[index + 1]?.startsWith('@@'))
    );
  }

  // The HTML of a diff (code, its lines each ending with a line break), or null for an
  // empty one, which Words then shows as a code block. Each line has its indicator, the +
  // or -, in a column of its own and then its text, an unchanged line without the space
  // that starts it, so it lines up with the changed lines, as in Diff.
  private static render({ code }: CodeOptions) {
    if (code.trim() === '') return null;
    const lines = code.replace(/\r?\n$/, '').split(/\r?\n/);
    const kinds = DiffRenderer.diffLineKinds(lines);
    const rows = lines.map((line, index) => {
      const kind = kinds[index];
      return `<div data-diff-line="${kind.name}"><span data-diff-indicator="" aria-hidden="true">${kind.indicator}</span><span data-diff-text="">${DiffRenderer.escapeHtml(kind.text(line))}</span></div>`;
    });
    return `<div data-reply-diff=""><div data-diff-lines="">${rows.join('')}</div></div>`;
  }

  private static escapeHtml(text: string) {
    return text.replace(/[&<>"']/g, (char) => DiffRenderer.ENTITIES.get(char) ?? char);
  }
}
