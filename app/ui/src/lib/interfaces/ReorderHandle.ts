import type { KeyboardEventHandler, MouseEventHandler, PointerEventHandler, RefCallback } from 'react';

// The props to spread on the element that a drag of a ReorderList's item starts from, such
// as the item's own button (see ItemReorder): its ref, the pointer and keyboard listeners,
// a description of how to drag it for screen readers, and what keeps the drop's click from
// counting. It has none of them while the item can't be dragged.
export interface ReorderHandle {
  ref?: RefCallback<HTMLElement>;
  onPointerDown?: PointerEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
  onClickCapture?: MouseEventHandler<HTMLElement>;
  'aria-describedby'?: string;
}
