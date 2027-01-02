// What someone typed into the search, as the words to look for, and where those are in a text: where a
// word of the text starts with one, so that dock finds Docker, whatever its capitals and its kind of
// apostrophe.
export class SearchQuery {
  // What a question is asked with, such as how to remove a host, and says nothing of what it's about.
  private static readonly COMMON = new Set('a an and are can do does for from how i in is it my of on or the to what when where which why with you your'.split(' '));

  readonly words: string[];

  constructor(typed: string) {
    const words = typed.toLowerCase().replaceAll('’', "'").split(/[\s,;:?!]+/).filter(Boolean);
    const telling = words.filter((word) => !SearchQuery.COMMON.has(word));
    // Without the s that most plurals end in, so that hosts finds a host.
    this.words = (telling.length > 0 ? telling : words).map((word) => (word.length > 3 ? word.replace(/s$/, '') : word));
  }

  static isIn(text: string, word: string) {
    return SearchQuery.pattern([word]).test(text);
  }

  // Matches each word of a text, whole, that starts with one of words.
  static pattern(words: string[]) {
    const starts = words.map((word) => word.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&').replaceAll("'", "['’]"));
    return new RegExp(`(?<![\\p{L}\\p{N}])((?:${starts.join('|')})[\\p{L}\\p{N}]*)`, 'giu');
  }
}
