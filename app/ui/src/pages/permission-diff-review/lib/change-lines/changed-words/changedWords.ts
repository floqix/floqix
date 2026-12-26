import type { LinePart } from '../../interfaces/LinePart.ts';
import { LineComparison } from './lineComparison.ts';

// The words that changed in lines Claude rewrote, so a word or two in a long line can be found
// without comparing the two lines by eye.
export class ChangedWords {
  // How alike a removed line and an added one are for the second to be the first, rewritten.
  private static readonly LEAST_LIKENESS = 0.35;

  // The most pairs of lines to compare in one place: past that, it's text written anew.
  private static readonly MOST_PAIRS = 400;

  // The pieces of each line of a change in one place, the lines taken out (removed) and those
  // put there (added), in order. Each removed line goes with the added line most like it, after
  // the one that the line before went with, and in the two, what differs is marked as changed.
  // A line that goes with none is a single piece, with nothing marked: all of it is new, or
  // gone.
  static mark(removed: string[], added: string[]): { removed: LinePart[][]; added: LinePart[][] } {
    const parts = { removed: removed.map(ChangedWords.whole), added: added.map(ChangedWords.whole) };
    if (removed.length * added.length > ChangedWords.MOST_PAIRS) return parts;

    let after = -1;
    for (const [index, line] of removed.entries()) {
      const rewritten = added
        .map((other, at) => ({ at, comparison: new LineComparison(line, other) }))
        .filter(({ at, comparison }) => at > after && comparison.likeness() >= ChangedWords.LEAST_LIKENESS)
        .sort((one, other) => other.comparison.likeness() - one.comparison.likeness())
        .at(0);
      if (!rewritten) continue;
      after = rewritten.at;
      parts.removed[index] = rewritten.comparison.removedParts();
      parts.added[rewritten.at] = rewritten.comparison.addedParts();
    }
    return parts;
  }

  // A line as a single piece, with nothing marked.
  static whole(text: string): LinePart[] {
    return [{ text, changed: false }];
  }
}
