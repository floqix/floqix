import { useState } from 'react';

// Which items of a list arrived after a component first drew it, to light up as they
// arrive, unlike the ones it opened with, each item known by its key.
export class NewArrivals {
  // The keys of the items the list opened with.
  private readonly openedWith: Set<string>;

  constructor(keys: string[]) {
    this.openedWith = new Set(keys);
  }

  // Whether the item known by key arrived after the list was first drawn.
  arrived(key: string) {
    return !this.openedWith.has(key);
  }

  // The arrivals of a list whose items have keys, made from the keys the component first
  // draws it with, and kept from then on.
  static useNewArrivals(keys: string[]) {
    const [arrivals] = useState(() => new NewArrivals(keys));
    return arrivals;
  }
}
