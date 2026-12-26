import { useLayoutEffect, useState } from 'react';
import { RowPlace } from './rowPlace';

// Keeps the rows of a table that you read where they are as others come in over them, once you've
// scrolled past the first. Chromium does that by itself, but not for the Performance page's own
// tables, as each is in a box that can scroll sideways.
export class TablePlace {
  private scroller: HTMLElement | null = null;
  private held: RowPlace | null = null;

  // One for the component that calls it, whose table's latest event has the ID latestId.
  static useTablePlace(latestId: number) {
    const [place] = useState(() => new TablePlace());
    useLayoutEffect(() => place.held?.restore(), [place, latestId]);
    return place;
  }

  // The ref of the element that scrolls.
  readonly ref = (scroller: HTMLElement | null) => {
    this.scroller = scroller;
  };

  // The page has scrolled.
  readonly scrolled = () => {
    const first = this.scroller && RowPlace.firstInSight(this.scroller, 'tbody tr');
    this.held = first && first.index > 0 ? first : null;
  };
}
