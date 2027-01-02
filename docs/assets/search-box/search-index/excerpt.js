import { SearchQuery } from './searchQuery.js';
export class Excerpt {
    static BEFORE = 24;
    static LENGTH = 160;
    entry;
    words;
    constructor(entry, { words }) {
        this.entry = entry;
        this.words = words;
    }
    parts() {
        const start = this.start();
        const line = `${start > 0 ? '… ' : ''}${this.entry.text.slice(start, start + Excerpt.LENGTH)}`;
        return line.split(SearchQuery.pattern(this.words)).map((text, position) => ({ text, isMatch: position % 2 === 1 }));
    }
    start() {
        const { title, place, text } = this.entry;
        const unseen = this.words.filter((word) => !SearchQuery.isIn(`${title} ${place}`, word));
        const [found = 0] = [this.words.join(' '), ...unseen, ...this.words].flatMap((words) => [...text.matchAll(SearchQuery.pattern([words]))].map(({ index }) => index));
        if (found <= Excerpt.BEFORE)
            return 0;
        const before = text.slice(found - Excerpt.BEFORE, found);
        return found - before.length + before.indexOf(' ') + 1;
    }
}
