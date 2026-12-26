import type { LinePart } from '../../interfaces/LinePart.ts';

// A removed line beside an added one, word by word: how alike the two are, and which words of
// each the other doesn't have. The words they share are their longest common subsequence.
export class LineComparison {
  // A word, a run of spaces, or a single other character.
  private static readonly WORDS = /[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu;

  private readonly removed: string[];
  private readonly added: string[];
  // Which of each line's words the other has too, by their index.
  private readonly keptOfRemoved = new Set<number>();
  private readonly keptOfAdded = new Set<number>();

  constructor(removed: string, added: string) {
    this.removed = removed.match(LineComparison.WORDS) ?? [];
    this.added = added.match(LineComparison.WORDS) ?? [];
    this.findKept();
  }

  // How much of the two lines is in both, by their characters other than spaces, from 0, for
  // two with nothing in common, to 1.
  likeness() {
    const kept = LineComparison.inkOf(this.removed.filter((_word, index) => this.keptOfRemoved.has(index)));
    const all = LineComparison.inkOf(this.removed) + LineComparison.inkOf(this.added);
    return all === 0 ? 0 : (2 * kept) / all;
  }

  removedParts(): LinePart[] {
    return LineComparison.partsOf(this.removed, this.keptOfRemoved);
  }

  addedParts(): LinePart[] {
    return LineComparison.partsOf(this.added, this.keptOfAdded);
  }

  // Finds the words the two share, from how many each pair of the lines' ends has in common.
  private findKept() {
    const width = this.added.length + 1;
    const shared = new Uint32Array((this.removed.length + 1) * width);
    for (const [row, word] of [...this.removed.entries()].reverse()) {
      for (const [column, other] of [...this.added.entries()].reverse()) {
        const here = row * width + column;
        shared[here] = word === other ? shared[here + width + 1] + 1 : Math.max(shared[here + width], shared[here + 1]);
      }
    }
    let column = 0;
    for (const [row, word] of this.removed.entries()) {
      // Past the added words that no word from here on is shared with.
      while (column < this.added.length && word !== this.added[column] && shared[row * width + column + 1] >= shared[(row + 1) * width + column]) {
        column += 1;
      }
      if (word !== this.added[column]) continue;
      this.keptOfRemoved.add(row);
      this.keptOfAdded.add(column);
      column += 1;
    }
  }

  // How many characters words have, not counting spaces.
  private static inkOf(words: string[]) {
    return words.join('').replace(/\s/g, '').length;
  }

  // words as a line's pieces, each as long as it can be: those the other line has too (kept)
  // and those that changed. A space between two that changed goes with them.
  private static partsOf(words: string[], kept: Set<number>): LinePart[] {
    const parts: LinePart[] = [];
    for (const [index, text] of words.entries()) {
      const between = /^\s+$/.test(text) && !kept.has(index - 1) && !kept.has(index + 1) && index > 0 && index < words.length - 1;
      const changed = between || !kept.has(index);
      const last = parts.at(-1);
      if (last?.changed === changed) last.text += text;
      else parts.push({ text, changed });
    }
    return parts;
  }
}
