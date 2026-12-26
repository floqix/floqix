// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a page of what Claude reads of a session (see SessionRecord): the end of a list of
// turns, or of a turn's steps, as many as fit, with how many come before them, so that Claude
// never takes what it isn't shown for what isn't there.
import type { PageItem } from './PageItem.main.ts';

export class Page {
  // How much a page has, in characters of JSON: about 5,000 tokens. Claude Code moves what a
  // tool returns to a file from 50,000 characters.
  static readonly SIZE = 16_000;

  // What's on the page, in the order it came.
  readonly shown: object[];
  // How many come before it, and the number of its first.
  private readonly earlier: number;
  private readonly first: number | undefined;

  // The page that ends just before the item numbered before, or at the end of items for none.
  // It has one at least, whatever its size.
  constructor(items: PageItem[], before = Infinity) {
    const upToHere = items.filter((item) => item.number < before);
    let size = 0;
    const tooMany = upToHere.findLastIndex((item) => {
      size += JSON.stringify(item.shown).length;
      return size > Page.SIZE;
    });
    this.earlier = Math.max(0, Math.min(tooMany + 1, upToHere.length - 1));
    this.first = upToHere[this.earlier]?.number;
    this.shown = upToHere.slice(this.earlier).map((item) => item.shown);
  }

  // How many of what the page is of (name, such as turns) come before it, and what to call the
  // tool with to read them, beside its other arguments (others); or nothing when none does.
  leftOut(name: string, others: object = {}) {
    return this.earlier > 0 ? { leftOut: { [name]: this.earlier, readWith: { ...others, before: this.first } } } : {};
  }
}
