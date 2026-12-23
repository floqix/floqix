// The spaces that words need around them where they go in a text, so that they don't run
// together with those beside them (see WordInsertion).
export class WordSpacing {
  // words with a space before them, unless the text before them ends in one or in an opening
  // bracket, and a space after them when the text after them starts with a word.
  static fit(before: string, words: string, after: string) {
    return `${/[^\s([{]$/.test(before) ? ' ' : ''}${words}${/^[\p{L}\p{N}]/u.test(after) ? ' ' : ''}`;
  }
}
