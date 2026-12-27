// The words that changed in lines that Claude rewrites, so that a word or two in a long line can be
// found without comparing the two lines by eye.
import { ChangeLineKinds } from '../../change-line-kind/changeLineKinds.ts';
import type { ChangeLine } from '../../interfaces/ChangeLine.ts';
import { LineComparison } from './lineComparison.ts';
import { LineWords } from './lineWords.ts';

export class ChangedWords {
  // How alike a removed line and an added one are, at least, when the second is the first, rewritten.
  private static readonly LEAST_LIKENESS = 0.35;

  // The most pairs of lines to look at in one place: past that, it's text written anew.
  private static readonly MOST_PAIRS = 400;

  // The lines of a change in one place, those removed there and then those added (place), with what
  // differs marked in each that was rewritten: a removed line, and the added line most like it, after
  // the one that the removed line before it became. Any other stays as it is, as all of it is gone,
  // or new.
  static marked(place: ChangeLine[]): ChangeLine[] {
    const removed = place.filter(({ kind }) => kind === ChangeLineKinds.REMOVED);
    const added = place.filter(({ kind }) => kind === ChangeLineKinds.ADDED);
    const pairs = removed.length * added.length;
    if (pairs === 0 || pairs > ChangedWords.MOST_PAIRS) return place;

    const marked = new Map<ChangeLine, ChangeLine>();
    let candidates = added.map((line) => ({ line, words: new LineWords(line.text) }));
    for (const line of removed) {
      const words = new LineWords(line.text);
      const rewritten = ChangedWords.mostLike(words, candidates);
      if (!rewritten) continue;
      const comparison = new LineComparison(words, rewritten.words);
      if (comparison.likeness() < ChangedWords.LEAST_LIKENESS) continue;
      marked.set(line, { ...line, parts: comparison.removedParts() });
      marked.set(rewritten.line, { ...rewritten.line, parts: comparison.addedParts() });
      candidates = candidates.slice(candidates.indexOf(rewritten) + 1);
    }
    return place.map((line) => marked.get(line) ?? line);
  }

  // Which of candidates is most like the line whose words are words, when any is enough like it. It
  // goes by the words that two lines share, wherever each has them, which is quick to tell, and never
  // finds two lines less alike than comparing them word by word does.
  private static mostLike(words: LineWords, candidates: { line: ChangeLine; words: LineWords }[]) {
    const likenesses = candidates.map((candidate) => words.likeness(candidate.words));
    const most = Math.max(...likenesses);
    return most >= ChangedWords.LEAST_LIKENESS ? candidates[likenesses.indexOf(most)] : undefined;
  }
}
