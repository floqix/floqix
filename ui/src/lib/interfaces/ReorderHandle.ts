import type { DOMAttributes } from 'react';

// One item of a ReorderList (id, its ID there). It draws a box around the item that
// moves while it's dragged, and hands children a function's worth of state to draw the
// item with: children({ reordering, reorderable, handle }). reordering is whether this
// item is being dragged now, so it can show the grip icon (ReorderGrip); reorderable
// whether the list has others to move past, so the item can show a grabbing hand; and
// handle the props to spread on the element a drag starts from, such as the item's own
// button: its ref, the pointer and keyboard listeners, a description of how to drag it
// for screen readers, and what keeps the drop's click from counting.
export interface ReorderHandle extends Pick<DOMAttributes<HTMLElement>, 'onPointerDown' | 'onKeyDown' | 'onClickCapture'> {
  ref?: (element: HTMLElement | null) => void;
  'aria-describedby'?: string;
}
