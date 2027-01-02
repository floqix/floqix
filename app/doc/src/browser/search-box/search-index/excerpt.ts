import type { ExcerptPart } from './interfaces/ExcerptPart.ts';
import type { SearchEntry } from './interfaces/SearchEntry.ts';
import { SearchQuery } from './searchQuery.ts';

// The line of an entry that the search shows under its title, for someone to see why it was found:
// its text from a little before their words in it, or from its start, when they're only in its title
// or its place.
export class Excerpt {
  // How many characters of it come before those words at most, so that they show on a phone too.
  private static readonly BEFORE = 24;
  // How many it has in all, which is more than a line of the results has room for.
  private static readonly LENGTH = 160;

  private readonly entry: SearchEntry;
  private readonly words: string[];

  constructor(entry: SearchEntry, { words }: SearchQuery) {
    this.entry = entry;
    this.words = words;
  }

  parts(): ExcerptPart[] {
    const start = this.start();
    const line = `${start > 0 ? '… ' : ''}${this.entry.text.slice(start, start + Excerpt.LENGTH)}`;
    // Splitting it at the words that match puts one of them at every other position, from the second.
    return line.split(SearchQuery.pattern(this.words)).map((text, position) => ({ text, isMatch: position % 2 === 1 }));
  }

  // Where in the text it starts, which is at the start of a word. What someone typed comes first when
  // it's there as it is, then the words that the title and the place above the line don't have.
  private start() {
    const { title, place, text } = this.entry;
    const unseen = this.words.filter((word) => !SearchQuery.isIn(`${title} ${place}`, word));
    const [found = 0] = [this.words.join(' '), ...unseen, ...this.words].flatMap((words) => [...text.matchAll(SearchQuery.pattern([words]))].map(({ index }) => index));
    if (found <= Excerpt.BEFORE) return 0;
    const before = text.slice(found - Excerpt.BEFORE, found);
    return found - before.length + before.indexOf(' ') + 1;
  }
}
