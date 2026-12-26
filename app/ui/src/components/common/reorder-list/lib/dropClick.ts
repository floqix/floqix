import { useRef } from 'react';
import type { UniqueIdentifier } from '@dnd-kit/core';

// The click the browser sends on an item of a ReorderList as it's dropped, which counts
// for nothing, so that a drop doesn't open the item.
export class DropClick {
  // The item whose drop the browser's next click comes from, until that click is over.
  private id: UniqueIdentifier | null = null;

  // The drop's click of the ReorderList that calls it, made once for it.
  static useDropClick() {
    const dropClick = useRef<DropClick | null>(null);
    dropClick.current ??= new DropClick();
    return dropClick.current;
  }

  // Item id has just been dropped. The click its drop sends, if any, comes before anything
  // set to run after it.
  dropped(id: UniqueIdentifier) {
    this.id = id;
    setTimeout(() => {
      if (this.id === id) this.id = null;
    }, 0);
  }

  // Whether the click on item id is the one its drop sent, which then counts for
  // nothing. It's an arrow function, so the list can hand it to its items as it is.
  readonly take = (id: UniqueIdentifier) => {
    if (this.id !== id) return false;
    this.id = null;
    return true;
  };
}
