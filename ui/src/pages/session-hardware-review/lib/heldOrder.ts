import { useState } from 'react';

// The order of a list sorted by figures that change every 2 s, held still long enough to
// read and click: a row moves to where its figure puts it only every so often, and never
// while you point at the list or have the keyboard in it.
export class HeldOrder {
  // How long an order stands before the next, in seconds.
  private static readonly STANDS = 10;

  private order: readonly string[] = [];
  private since = Number.NEGATIVE_INFINITY;

  // The order for the list that calls it, made once for it.
  static useHeldOrder() {
    const [order] = useState(() => new HeldOrder());
    return order;
  }

  // The order to draw now (at, in seconds), of the rows as their figures sort them
  // (sorted): that one once the last has stood long enough and nobody is using the list
  // (inUse), or else the last, without the rows that have gone and with new ones at its
  // end. fresh takes the sorted order at once, as when you pick another figure to sort by.
  next(sorted: readonly string[], at: number, inUse: boolean, fresh: boolean) {
    if (fresh || (!inUse && at - this.since >= HeldOrder.STANDS)) {
      this.order = sorted;
      this.since = at;
    } else {
      const kept = this.order.filter((key) => sorted.includes(key));
      this.order = [...kept, ...sorted.filter((key) => !kept.includes(key))];
    }
    return this.order;
  }
}
