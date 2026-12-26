// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what Claude's tools have changed in the saved sessions that the page hasn't taken
// in yet (see SessionStore in sessionStore.main.ts). The page saves all of its sessions each
// time any of them changes, so a save it sent before it heard of such a change would undo it.
// So each change is kept here until the page has it, and made again in what the page saves
// meanwhile.
import type { SavedTabs } from '../../lib/bridge.ts';

export class PendingChanges {
  // Each change, with its number, the oldest first, and the number of the last one made. They
  // go on from 1 for as long as the app runs, however often the page reloads.
  private pending: { number: number; make: (saved: SavedTabs) => SavedTabs }[] = [];
  private lastMade = 0;

  // Adds a change (make), and gives its number, for the page to say that it has taken it in.
  add(make: (saved: SavedTabs) => SavedTabs) {
    this.lastMade += 1;
    this.pending.push({ number: this.lastMade, make });
    return this.lastMade;
  }

  // The sessions as the page saves them (saved), once it has taken in the changes up to the one
  // numbered lastTaken, with those after it made in them too.
  madeIn(saved: SavedTabs, lastTaken: number) {
    this.pending = this.pending.filter(({ number }) => number > lastTaken);
    return this.pending.reduce((before, { make }) => make(before), saved);
  }

  // Forgets them all, as the page opens with the saved sessions, which have them.
  clear() {
    this.pending = [];
  }
}
