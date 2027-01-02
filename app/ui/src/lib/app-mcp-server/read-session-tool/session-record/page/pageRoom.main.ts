// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how much room a page has left (see Page) as items go on it, in characters of the
// JSON that Claude is given of them.
import type { PageItem } from '../PageItem.main.ts';

export class PageRoom {
  private left: number;

  constructor(size: number) {
    this.left = size;
  }

  // Takes the room that item needs, and says whether the page had that much left.
  take(item: PageItem) {
    this.left -= JSON.stringify(item.shown).length;
    return this.left >= 0;
  }
}
