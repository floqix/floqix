import { useLayoutEffect, useState } from 'react';
import { RowPlace } from './rowPlace';

// Keeps the rows of the Events tab's table that you read where they are as others come in over them
// or change height, as when the panel beside the table narrows it: the event you have open, as long
// as it's in sight, or else the first row in sight, once you've scrolled past the table's first.
// Until then, new ones push the others down. A row you open or close stays where it is too.
export class TablePlace {
  // The table's rows, each an event's (see EventRow), and the one that's open, whose button says so.
  private static readonly ROWS = '[data-event]';
  private static readonly OPEN_ROW = '[data-event]:has([aria-expanded="true"])';

  private scroller: HTMLElement | null = null;
  // How wide that was when its rows were last put in place, in px, and where the row that stays was.
  private width = 0;
  private held: RowPlace | null = null;

  // One for the component that calls it, whose table lists events, with the one whose ID is openId
  // open.
  static useTablePlace(events: readonly unknown[], openId: string | null) {
    const [place] = useState(() => new TablePlace());
    useLayoutEffect(() => place.keep(), [place, events, openId]);
    return place;
  }

  // The ref of the element that scrolls. When that changes size, its rows can change height.
  readonly ref = (scroller: HTMLElement | null) => {
    if (!scroller) return;
    this.scroller = scroller;
    const observer = new ResizeObserver(() => this.keep());
    observer.observe(scroller);
    return () => observer.disconnect();
  };

  // The element has scrolled: works out again which row stays. When it has changed width too, which
  // it can be told of later than of the scroll, its rows first go back to where they were.
  readonly scrolled = () => {
    if (this.scroller?.clientWidth === this.width) this.chooseRow();
    else this.keep();
  };

  // You're about to open or close the event of row, which without one is the row that's open. It
  // stays where it is as long as it's in sight. Once you've scrolled away from it, what stayed
  // until now still does.
  hold(row = this.openRow()) {
    if (this.scroller && row && RowPlace.isInSight(row, this.scroller)) this.held = new RowPlace(this.scroller, row);
  }

  // The table has changed: puts the row that stays back where it was.
  private keep() {
    this.held?.restore();
    this.width = this.scroller?.clientWidth ?? 0;
    this.chooseRow();
  }

  // Has the open row stay, or else the first in sight, each where it is now.
  private chooseRow() {
    this.held = null;
    this.hold();
    if (!this.held) this.holdFirstInSight();
  }

  // Has the first row in sight stay, unless that's the table's first.
  private holdFirstInSight() {
    const { scroller } = this;
    if (!scroller) return;
    const rows = [...scroller.querySelectorAll(TablePlace.ROWS)];
    const first = rows.findIndex((row) => RowPlace.topOf(row, scroller) >= 0);
    if (first > 0) this.held = new RowPlace(scroller, rows[first]);
  }

  private openRow() {
    return this.scroller?.querySelector(TablePlace.OPEN_ROW) ?? undefined;
  }
}
