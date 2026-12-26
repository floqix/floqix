import { useLayoutEffect, useState } from 'react';
import { RowPlace } from './rowPlace';

// Keeps the rows of a table that you read where they are as others come in over them or change
// height: the event you have open, as long as it's in sight, or else the first row in sight, once
// you've scrolled past the table's first. Until then, new ones push the others down. A row you open
// or close stays where it is too, however the rows around it change.
export class TablePlace {
  // Each of the table's rows, with what's open under it.
  private static readonly ROWS = 'tbody';
  // What a row that's open has in it: its button, which says so.
  private static readonly OPEN = '[aria-expanded="true"]';

  private scroller: HTMLElement | null = null;
  private held: RowPlace | null = null;

  // One for the component that calls it, whose table shows the events, some of them open, by their
  // IDs (open).
  static useTablePlace(events: readonly unknown[], open: ReadonlySet<number>) {
    const [place] = useState(() => new TablePlace());
    useLayoutEffect(() => place.keep(), [place, events, open]);
    return place;
  }

  // The ref of the element that scrolls.
  readonly ref = (scroller: HTMLElement | null) => {
    this.scroller = scroller;
  };

  // The page has scrolled: works out again which row stays.
  readonly scrolled = () => {
    const { scroller } = this;
    if (!scroller) return;
    const row = TablePlace.rowToHold(scroller);
    this.held = row ? new RowPlace(scroller, row) : null;
  };

  // You're about to open or close the event of a row, which stays where it is as long as it's in
  // sight. Once you've scrolled away from it, what stayed until now still does.
  hold(row: Element) {
    if (this.scroller && RowPlace.isInSight(row, this.scroller)) this.held = new RowPlace(this.scroller, row);
  }

  // The table has changed: puts the row that stays back where it was.
  private keep() {
    this.held?.restore();
    this.scrolled();
  }

  private static rowToHold(scroller: HTMLElement) {
    const rows = [...scroller.querySelectorAll(TablePlace.ROWS)];
    const open = rows.find((row) => row.querySelector(TablePlace.OPEN) && RowPlace.isInSight(row, scroller));
    const first = rows.findIndex((row) => RowPlace.topOf(row, scroller) >= 0);
    return open ?? (first > 0 ? rows[first] : undefined);
  }
}
