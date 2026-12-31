import type { MouseEventHandler, RefCallback } from 'react';
import type { ReorderListeners } from './ReorderListeners.ts';

// The props to spread on the element that a drag of a ReorderList's item starts from, such
// as the item's own button (see ReorderableItem): its ref, the pointer and keyboard listeners
// (ReorderListeners), a description of how to drag it for screen readers, and what keeps the
// drop's click from counting. It has none of them while the item can't be dragged.
export interface ReorderHandle extends ReorderListeners {
  ref?: RefCallback<HTMLElement>;
  onClickCapture?: MouseEventHandler<HTMLElement>;
  'aria-describedby'?: string;
}
