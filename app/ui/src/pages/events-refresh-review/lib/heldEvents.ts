import { useLayoutEffect, useMemo, useState, type RefCallback } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';
import type { ListedEvent } from './interfaces/ListedEvent';

// Keeps option C's table still: the events that come in while you look wait until you ask for them
// (show). Those that were there as you opened the tab are listed from the start, and an empty table
// has nothing to keep still, so it takes the first ones in by itself.
export class HeldEvents {
  private readonly changes = new ChangeNotifier();
  private scroller?: HTMLElement;
  private events: ListedEvent[] = [];
  private listed: ListedEvent[] = [];
  // Up to when those that came in are listed, and up to when they were before you last asked.
  private until = 0;
  private before = 0;
  // Whether you've just asked for those that wait, which the page then goes to.
  private asked = false;

  // One for the component that calls it, whose table has events, which is drawn again as you ask for
  // those that wait.
  static useHeldEvents(events: ListedEvent[]) {
    const [held] = useState(() => new HeldEvents());
    ChangeNotifier.useChanges(held.changes);
    // It works out what's listed as the component is drawn, from what it's drawn with.
    useMemo(() => held.take(events), [held, events]);
    const shown = held.shown();
    useLayoutEffect(() => held.settle(), [held, shown]);
    return held;
  }

  // The ref of the element that scrolls the table.
  readonly ref: RefCallback<HTMLElement> = (scroller) => {
    this.scroller = scroller ?? undefined;
  };

  // The events that the table lists. It's the same array until one of them changes or you ask for
  // more.
  shown() {
    return this.listed;
  }

  // How many came in that the table doesn't list yet.
  waiting() {
    return this.events.length - this.listed.length;
  }

  // Lists those that wait too, whose rows light up, and goes to the top of the page, where they are.
  readonly show = () => {
    this.asked = true;
    this.list();
  };

  private list() {
    this.before = this.until;
    this.until = Date.now();
    this.take(this.events);
    this.changes.notify();
  }

  // The table has what's listed now.
  private settle() {
    if (this.asked) this.scroller?.scrollTo({ top: 0 });
    this.asked = false;
    if (this.listed.length === 0 && this.waiting() > 0) this.list();
  }

  private take(events: ListedEvent[]) {
    this.events = events;
    this.listed = events.filter(({ litAt }) => litAt <= this.until).map((event) => (event.litAt > this.before ? { ...event, litAt: this.until } : event));
  }
}
