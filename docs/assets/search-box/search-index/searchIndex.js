import { Excerpt } from './excerpt.js';
import { SearchQuery } from './searchQuery.js';
export class SearchIndex {
    static MOST = 8;
    entries;
    constructor(entries) {
        this.entries = entries;
    }
    static async load(url) {
        const response = await fetch(url);
        if (!response.ok)
            throw new Error(`${url} answered ${response.status}.`);
        return new SearchIndex(await response.json());
    }
    find(typed) {
        const query = new SearchQuery(typed);
        if (query.words.length === 0)
            return [];
        return this.entries
            .map((entry) => ({ entry, score: SearchIndex.score(entry, query) }))
            .filter(({ score }) => score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, SearchIndex.MOST)
            .map(({ entry }) => ({ ...entry, excerpt: new Excerpt(entry, query).parts() }));
    }
    static score({ title, place, url, text }, { words }) {
        const isSection = url.includes('#');
        if (isSection && !words.some((word) => SearchQuery.isIn(`${title} ${text}`, word)))
            return 0;
        const fields = [
            { text: title, points: isSection ? 10 : 12 },
            { text: place, points: 4 },
            { text, points: 1 },
        ];
        const points = words.map((word) => fields.find((field) => SearchQuery.isIn(field.text, word))?.points ?? 0);
        return points.includes(0) ? 0 : points.reduce((sum, each) => sum + each, 0);
    }
}
