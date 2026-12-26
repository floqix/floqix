// The words of a line, for telling how alike it is to another, and what differs between them (see
// LineComparison).
export class LineWords {
  // A word, with the marks on its letters and what joins them, a run of spaces, or a single other
  // character.
  private static readonly WORDS = /[\p{L}\p{M}\p{N}_\u200c\u200d]+|\s+|[^\p{L}\p{M}\p{N}_\u200c\u200d\s]/gu;

  // The words, in order, which make up the whole line.
  readonly words: string[];
  // How many times the line has each word, other than spaces.
  private readonly counts = new Map<string, number>();

  constructor(line: string) {
    this.words = line.match(LineWords.WORDS) ?? [];
    for (const word of this.words) {
      if (word.trim() !== '') this.counts.set(word, (this.counts.get(word) ?? 0) + 1);
    }
  }

  // How much of this line and other has a match in the other of them, wherever it is there, from 0,
  // for two with no word in common, to 1.
  likeness(other: LineWords) {
    const all = this.length() + other.length();
    const shared = [...this.counts].reduce((sum, [word, count]) => sum + word.length * Math.min(count, other.counts.get(word) ?? 0), 0);
    return all === 0 ? 0 : (2 * shared) / all;
  }

  // How many characters the line has, not counting spaces.
  length() {
    return LineWords.lengthOf(this.words);
  }

  // How many characters words have, not counting spaces.
  static lengthOf(words: string[]) {
    return words.reduce((sum, word) => sum + word.trim().length, 0);
  }
}
