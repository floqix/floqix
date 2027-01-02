import type { ExcerptPart } from './ExcerptPart.ts';
import type { SearchEntry } from './SearchEntry.ts';

// An entry that the search found, with the line of it that has what someone typed.
export interface SearchResult extends SearchEntry {
  excerpt: ExcerptPart[];
}
