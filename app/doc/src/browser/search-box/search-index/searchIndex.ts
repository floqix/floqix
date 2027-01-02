import type { SearchEntry } from './SearchEntry.ts';

// What the search looks through: every page of the documentation and every section of one, which the
// build writes into search.json.
export class SearchIndex {
  // How many it finds at most, as someone who doesn't see theirs among these types another word.
  private static readonly MOST = 8;

  private readonly entries: SearchEntry[];

  constructor(entries: SearchEntry[]) {
    this.entries = entries;
  }

  static async load(url: URL) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url} answered ${response.status}.`);
    return new SearchIndex(await response.json());
  }

  // The entries that have every word of what someone typed, or a longer word that it starts or is
  // part of, those with the words in their titles first.
  find(typed: string) {
    const words = SearchIndex.words(typed);
    if (words.length === 0) return [];
    return this.entries
      .map((entry) => ({ entry, score: SearchIndex.score(entry, words) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, SearchIndex.MOST)
      .map(({ entry }) => entry);
  }

  // The words, without the s that most plurals end in, so that hosts finds a host.
  private static words(typed: string) {
    return SearchIndex.plain(typed).split(/[\s,;:?!]+/).filter(Boolean).map((word) => (word.length > 3 ? word.replace(/s$/, '') : word));
  }

  // How well an entry fits, or 0 when it lacks a word. A word counts most in the title, and a little
  // more there when a page is about it than when only a section is. A section that has the words only
  // in its page's title doesn't fit, as the page itself does, and its sections would fill the list.
  private static score({ title, place, url, text }: SearchEntry, words: string[]) {
    const isSection = url.includes('#');
    const own = SearchIndex.plain(`${title} ${text}`);
    if (isSection && !words.some((word) => own.includes(word))) return 0;
    const fields = [
      { text: SearchIndex.plain(title), points: isSection ? 10 : 12 },
      { text: SearchIndex.plain(place), points: 4 },
      { text: SearchIndex.plain(text), points: 1 },
    ];
    const points = words.map((word) => fields.find((field) => field.text.includes(word))?.points ?? 0);
    return points.includes(0) ? 0 : points.reduce((sum, each) => sum + each, 0);
  }

  // As someone types it, whatever its capitals and its kind of apostrophe.
  private static plain(text: string) {
    return text.toLowerCase().replaceAll('’', "'");
  }
}
