import { useLayoutEffect, useState } from 'react';

// How far down its list a side panel is scrolled, kept while an event that you opened takes the
// list's place, so that the list is back as you left it once you go back.
export class ListPlace {
  private scroller?: Element;
  private top = 0;

  // One for the component that calls it, whose panel shows the list (shown), or an event in its
  // place, which starts at its top.
  static useListPlace(shown: boolean) {
    const [place] = useState(() => new ListPlace());
    useLayoutEffect(() => place.scrollTo(shown ? place.top : 0), [place, shown]);
    return place;
  }

  // The event of a row of the list (row) is about to take the list's place.
  leave(row: Element) {
    this.scroller = ListPlace.scrollerOf(row);
    this.top = this.scroller?.scrollTop ?? 0;
  }

  private scrollTo(top: number) {
    if (this.scroller) this.scroller.scrollTop = top;
  }

  // What scrolls in the side panel that an element is in (see SidePanel).
  private static scrollerOf(element: Element) {
    return element.closest('aside')?.firstElementChild ?? undefined;
  }
}
