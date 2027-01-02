export class SearchQuery {
    static COMMON = new Set('a an and are can do does for from how i in is it my of on or the to what when where which why with you your'.split(' '));
    words;
    constructor(typed) {
        const words = typed.toLowerCase().replaceAll('’', "'").split(/[\s,;:?!]+/).filter(Boolean);
        const telling = words.filter((word) => !SearchQuery.COMMON.has(word));
        this.words = (telling.length > 0 ? telling : words).map((word) => (word.length > 3 ? word.replace(/s$/, '') : word));
    }
    static isIn(text, word) {
        return SearchQuery.pattern([word]).test(text);
    }
    static pattern(words) {
        const starts = words.map((word) => word.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&').replaceAll("'", "['’]"));
        return new RegExp(`(?<![\\p{L}\\p{N}])((?:${starts.join('|')})[\\p{L}\\p{N}]*)`, 'giu');
    }
}
