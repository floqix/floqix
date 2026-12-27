import type { KeyboardEventHandler, PointerEventHandler } from 'react';

// The listeners that start a drag of a ReorderList's item, which dnd-kit's sensors give (see
// ItemReorder): onPointerDown for the pointer, and onKeyDown for the keyboard.
export interface DragListeners {
  onPointerDown?: PointerEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
}
