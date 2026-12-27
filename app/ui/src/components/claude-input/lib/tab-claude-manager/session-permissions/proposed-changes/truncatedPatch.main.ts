// Runs in the main process (see the top of main.ts): as much of a change's lines as the app shows,
// as a very long one would take the page too long to draw, and too much to keep.
import type { ProposedChange } from '../../../../../../lib/bridge.ts';

export class TruncatedPatch {
  private static readonly MOST_LINES = 5000;
  // About as many characters as MOST_LINES lines have, for a file that has a few very long ones.
  private static readonly MOST_CHARACTERS = 500_000;

  // The first of lines, a unified diff's, that the app shows, whether there are more, and how many
  // lines all of it has, not counting its hunks' headers and its notes on a missing line break.
  static of(lines: string[]): Pick<ProposedChange, 'patch' | 'truncated' | 'lineCount'> {
    const first = lines.slice(0, TruncatedPatch.MOST_LINES).join('\n');
    const fits = first.length <= TruncatedPatch.MOST_CHARACTERS;
    return {
      patch: fits ? first : TruncatedPatch.wholeLines(first.slice(0, TruncatedPatch.MOST_CHARACTERS)),
      truncated: !fits || lines.length > TruncatedPatch.MOST_LINES,
      lineCount: lines.filter((line) => !/^(@@|\\)/.test(line)).length,
    };
  }

  // text without its last line, which is cut off, unless that's the only one of the file's.
  private static wholeLines(text: string) {
    const whole = text.slice(0, text.lastIndexOf('\n'));
    return /^[ +-]/m.test(whole) ? whole : text;
  }
}
