import type { KeyboardEventHandler, PointerEventHandler } from 'react';

// The listeners that start a drag of a ReorderList's item, or of a sortable list's item that
// dnd-kit moves, on the element it starts from (see ReorderableItem): dnd-kit's sensors'
// activators, onPointerDown for the pointer and onKeyDown for the keyboard. dnd-kit types
// them only as functions by event prop name.
export interface ReorderListeners {
  onPointerDown?: PointerEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
}
