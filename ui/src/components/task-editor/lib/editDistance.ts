// How many single characters must be added, removed or changed to turn one word into
// another (the Levenshtein distance), for telling a typo of a skill's name from a word
// that isn't one (see SkillReferences). Its tests run it in Node, which finds our files
// by their paths, with .ts.
export class EditDistance {
  static between(first: string, second: string): number {
    let previous = Array.from({ length: second.length + 1 }, (_, index) => index);
    for (const [row, letter] of Array.from(first).entries()) {
      const current = [row + 1];
      for (const [column, other] of Array.from(second).entries()) {
        current.push(Math.min(previous[column + 1] + 1, current[column] + 1, previous[column] + (letter === other ? 0 : 1)));
      }
      previous = current;
    }
    return previous[second.length];
  }
}
