import { useLayoutEffect, useMemo, useState, type RefCallback } from 'react';
import { RowPlace } from '@/components/performance-monitor/lib/table-place/rowPlace';
import { ChangeNotifier } from '@/lib/changeNotifier';
import type { ListedEvent } from './interfaces/ListedEvent';

// The events that came in over the rows you're reading, out of sight, in option D: once you've
// scrolled down the table or opened an event, its rows stay where they are (see TablePlace), so new
// ones come in above. Each counts until its row has been in sight, as you scroll up to it or go to
// the top (show).
export class UnseenEvents {
  // The table's rows, each an event's (see EventRow).
  private static readonly ROWS = '[data-event]';

  private readonly changes = new ChangeNotifier();
  private scroller?: HTMLElement;
  // The IDs of the events that the table had when it last changed, and of those not seen yet.
  private known: ReadonlySet<string> = new Set();
  private unseen: ReadonlySet<string> = new Set();
  // The IDs of those you last went to the top for, and when, for their rows to light up then.
  private shown: ReadonlySet<string> = new Set();
  private shownAt = 0;
  // Whether you've just asked to go to them.
  private asked = false;
  private events: ListedEvent[] = [];

  // One for the component that calls it, whose table lists events, which is drawn again as their
  // count changes. A component's effects run after those of what it draws, so the table has put its
  // rows in place by the time this looks which are out of sight.
  static useUnseenEvents(events: ListedEvent[]) {
    const [unseen] = useState(() => new UnseenEvents());
    ChangeNotifier.useChanges(unseen.changes);
    // It works out which rows light up as the component is drawn, from what it's drawn with.
    useMemo(() => unseen.take(events), [unseen, events, unseen.shownAt]);
    const listed = unseen.listed();
    useLayoutEffect(() => unseen.settle(), [unseen, listed]);
    return unseen;
  }

  // The events that the table lists, in which the rows that you last went to the top for light up as
  // you did. It's the same array until one of them changes or you go there again.
  listed() {
    return this.events;
  }

  // The ref of the element that scrolls the table.
  readonly ref: RefCallback<HTMLElement> = (scroller) => {
    this.scroller = scroller ?? undefined;
  };

  // The element has scrolled, which may have brought some of them in sight.
  readonly scrolled = () => {
    if (this.unseen.size > 0) this.keepOnly(this.unseen);
  };

  count() {
    return this.unseen.size;
  }

  // Lights up their rows and goes to the top of the page, where they are.
  readonly show = () => {
    this.asked = true;
    this.shown = this.unseen;
    this.shownAt = Date.now();
    this.unseen = new Set();
    this.changes.notify();
  };

  private take(events: ListedEvent[]) {
    this.events = events.map((event) => (this.shown.has(event.id) ? { ...event, litAt: this.shownAt } : event));
  }

  // The table has changed, and has its rows in place: goes to the top if you've asked to, which it
  // would undo any sooner, and then those that came in over what's in sight are unseen.
  private settle() {
    if (this.asked) this.goToTop();
    this.asked = false;
    const ids = this.events.map(({ id }) => id);
    const came = ids.filter((id) => !this.known.has(id));
    this.known = new Set(ids);
    this.keepOnly(new Set([...this.unseen, ...came]));
  }

  // The focus goes to the table's first row, as the button that had it is gone.
  private goToTop() {
    this.scroller?.scrollTo({ top: 0 });
    this.scroller?.querySelector<HTMLElement>(`${UnseenEvents.ROWS} button`)?.focus({ preventScroll: true });
  }

  // Of ids, those whose rows are over the element's top edge haven't been seen.
  private keepOnly(ids: ReadonlySet<string>) {
    const above = this.above();
    const unseen = new Set([...ids].filter((id) => above.has(id)));
    if (unseen.size === this.unseen.size && [...unseen].every((id) => this.unseen.has(id))) return;
    this.unseen = unseen;
    this.changes.notify();
  }

  // The IDs of the rows over the element's top edge.
  private above() {
    const above = new Set<string>();
    if (!this.scroller) return above;
    for (const row of this.scroller.querySelectorAll<HTMLElement>(UnseenEvents.ROWS)) {
      if (RowPlace.isInSight(row, this.scroller)) return above;
      above.add(row.dataset.event ?? '');
    }
    return above;
  }
}
