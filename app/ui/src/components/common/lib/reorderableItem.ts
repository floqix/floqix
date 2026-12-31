import { createContext, useContext, type CSSProperties, type MouseEvent } from 'react';
import type { UniqueIdentifier } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import type { ReorderHandle } from '@/lib/interfaces/ReorderHandle';
import type { ReorderListeners } from '@/lib/interfaces/ReorderListeners';
import type { ReorderState } from './ReorderState';

// An item of a ReorderList, which moves as it's dragged to another position, or slides aside
// for one that is. The component that draws the item asks for it, with useReorderableItem:
// ReorderItem, which draws a box that moves around the item, or, where a box can't go, a
// component that moves the item's own element, such as TaskRow a table's row. That
// component is drawn again at each step of a drag, for every item in the list, so in a list
// that may be long it keeps what's slow to draw out of that, as TaskRow does its menus (see
// FieldCells).
export class ReorderableItem {
  // What the ReorderList around an item tells it.
  static readonly Context = createContext<ReorderState>({ reorderable: false, takeDropClick: () => false });

  // How the other items slide aside when dnd-kit doesn't say.
  private static readonly SLIDE = 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)';

  // The item whose ID in its list is id: the props to spread on the element that moves
  // (item), and what to draw it with (reordering, reorderable and handle; see
  // ReorderItemState).
  static useReorderableItem(id: UniqueIdentifier) {
    const { reorderable, droppedId, takeDropClick } = useContext(ReorderableItem.Context);
    const { attributes, listeners, setActivatorNodeRef, setNodeRef, transform, transition, isDragging } = useSortable({
      id,
      disabled: !reorderable,
    });

    function handleClickCapture(event: MouseEvent<HTMLElement>) {
      if (!takeDropClick(id)) return;
      event.preventDefault();
      event.stopPropagation();
    }

    const handle: ReorderHandle = reorderable
      ? {
          ref: setActivatorNodeRef,
          // dnd-kit types its listeners only as functions by event prop name. They're its
          // sensors' activators, which take React's events (see ReorderListeners), and
          // there while the item is reorderable, as dnd-kit leaves them out while it's disabled.
          ...(listeners as ReorderListeners),
          'aria-describedby': attributes['aria-describedby'],
          onClickCapture: handleClickCapture,
        }
      : {};

    // Only up and down, at whole pixels.
    const y = Math.round(transform?.y ?? 0);
    const style: CSSProperties = {
      // An item that stays where it is has none, as dnd-kit moves each of the others by 0
      // during a drag, and Chromium would lay out every one of them again for it.
      transform: y === 0 ? undefined : `translate3d(0, ${y}px, 0)`,
      // The dragged item follows the pointer, and the dropped one lands at once.
      transition: isDragging || droppedId === id ? 'none' : (transition ?? ReorderableItem.SLIDE),
    };

    return { item: { ref: setNodeRef, style }, reordering: isDragging, reorderable, handle };
  }
}
