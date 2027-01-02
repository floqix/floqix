import { Excerpt } from './excerpt.ts';
import type { SearchEntry } from './interfaces/SearchEntry.ts';
import type { SearchResult } from './interfaces/SearchResult.ts';
import { SearchQuery } from './searchQuery.ts';

// What the search looks through: every page of the documentation, every section of one, and those of
// the guide on GitHub, which the build writes into search.json.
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

  // The entries that have every word of what someone typed, or a longer one that it starts, those with
  // the words in their titles first.
  find(typed: string): SearchResult[] {
    const query = new SearchQuery(typed);
    if (query.words.length === 0) return [];
    return this.entries
      .map((entry) => ({ entry, score: SearchIndex.score(entry, query) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, SearchIndex.MOST)
      .map(({ entry }) => ({ ...entry, excerpt: new Excerpt(entry, query).parts() }));
  }

  // How well an entry fits, or 0 when it lacks a word. A word counts most in the title, and a little
  // more there when a page is about it than when only a section is. A section that has the words only
  // in its page's title doesn't fit, as the page itself does, and its sections would fill the list.
  private static score({ title, place, url, text }: SearchEntry, { words }: SearchQuery) {
    const isSection = url.includes('#');
    if (isSection && !words.some((word) => SearchQuery.isIn(`${title} ${text}`, word))) return 0;
    const fields = [
      { text: title, points: isSection ? 10 : 12 },
      { text: place, points: 4 },
      { text, points: 1 },
    ];
    const points = words.map((word) => fields.find((field) => SearchQuery.isIn(field.text, word))?.points ?? 0);
    return points.includes(0) ? 0 : points.reduce((sum, each) => sum + each, 0);
  }
}
