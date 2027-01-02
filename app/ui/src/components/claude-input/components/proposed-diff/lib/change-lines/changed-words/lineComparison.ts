// A line that was removed beside one that was added in its place, word by word: which words of each
// the other doesn't have, and how alike that leaves the two.
import type { SequenceChange } from '../../../../../lib/sequence-diff/SequenceChange.ts';
import { SequenceDiff } from '../../../../../lib/sequence-diff/sequenceDiff.ts';
import type { LinePart } from '../../interfaces/LinePart.ts';
import { LineWords } from './lineWords.ts';

export class LineComparison {
  // The most words that may differ between the two: past that, they aren't the same line.
  private static readonly MOST_EDITS = 500;

  private readonly removed: LineWords;
  private readonly added: LineWords;
  private readonly changes: SequenceChange[];

  constructor(removed: LineWords, added: LineWords) {
    this.removed = removed;
    this.added = added;
    this.changes = SequenceDiff.changes(removed.words, added.words, LineComparison.MOST_EDITS);
  }

  // How much of the two lines is in both, in the same order, from 0, for two with nothing in
  // common, to 1.
  likeness() {
    const all = this.removed.length() + this.added.length();
    const changed = this.changes.map(({ start, end, newStart, newEnd }) => {
      return LineWords.lengthOf(this.removed.words.slice(start, end)) + LineWords.lengthOf(this.added.words.slice(newStart, newEnd));
    });
    return all === 0 ? 0 : 1 - changed.reduce((sum, length) => sum + length, 0) / all;
  }

  // The removed line's pieces, and the added one's.
  removedParts() {
    return LineComparison.partsOf(this.removed.words, this.changes.map(({ start, end }) => [start, end]));
  }

  addedParts() {
    return LineComparison.partsOf(this.added.words, this.changes.map(({ newStart, newEnd }) => [newStart, newEnd]));
  }

  // words as a line's pieces: those that changed, each from the index it starts at up to the one it
  // ends at (changed), and those between them. Spaces between two that changed go with them, so
  // that a phrase reads as one.
  private static partsOf(words: string[], changed: [number, number][]) {
    const parts: LinePart[] = [];
    const add = (text: string, isChanged: boolean) => {
      const last = parts.at(-1);
      if (last?.changed === isChanged) last.text += text;
      else if (text !== '') parts.push({ text, changed: isChanged });
    };

    const ranges = changed.filter(([start, end]) => start < end);
    for (const [i, [start, end]] of ranges.entries()) {
      const [, before] = ranges[i - 1] ?? [0, 0];
      const between = words.slice(before, start).join('');
      add(between, i > 0 && between.trim() === '');
      add(words.slice(start, end).join(''), true);
    }
    const [, last] = ranges.at(-1) ?? [0, 0];
    add(words.slice(last).join(''), false);
    return parts;
  }
}
