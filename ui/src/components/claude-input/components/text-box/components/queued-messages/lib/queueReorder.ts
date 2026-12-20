import { KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent, type Modifier } from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable';

// Dragging queued messages into another order (see QueuedMessages and QueuedRow), with
// dnd-kit: a row's grip starts a drag once the pointer has moved 4px, or from the
// keyboard, where Space picks the row up, the arrow keys move it, Space drops it and
// Escape puts it back. The row moves only up and down, no further than the list's ends,
// and follows the pointer at once.
export class QueueReorder {
  // The ways a drag starts, for the list's DndContext: the pointer and the keyboard.
  static useSensors() {
    return useSensors(
      // A press that moves less than 4px is a click, not a drag.
      useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
      useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );
  }

  // A dragged row moves only up and down, and no further than the list's ends.
  static upAndDownInList({ transform, activeNodeRect: row, containerNodeRect: list }: Parameters<Modifier>[0]) {
    if (!row || !list) return { ...transform, x: 0 };
    return { ...transform, x: 0, y: Math.max(list.top - row.top, Math.min(list.bottom - row.bottom, transform.y)) };
  }

  // The queue's IDs (ids) in their new order once a row is dropped (event), or undefined
  // when it was dropped where it was.
  static orderAfter(ids: string[], { active, over }: DragEndEvent): string[] | undefined {
    if (!over || active.id === over.id) return undefined;
    // dnd-kit's events carry the IDs the list gave it (items={ids}), the messages' own,
    // which are strings, though it types them only as its own UniqueIdentifier.
    return arrayMove(ids, ids.indexOf(active.id as string), ids.indexOf(over.id as string));
  }

  // A row's part in the drag, for the queued message with the ID id, which can be dragged
  // while draggable: ref, for the row; gripRef and grip, the ref and the props of the grip
  // a drag starts from (see ReorderButton); dragged, whether it's the row being dragged;
  // and style, which moves it only up and down, the row being dragged following the
  // pointer at once.
  static useRow(id: string, draggable: boolean) {
    const { attributes, listeners, setActivatorNodeRef, setNodeRef, transform, transition, isDragging } = useSortable({
      id,
      disabled: !draggable,
    });
    return {
      ref: setNodeRef,
      gripRef: setActivatorNodeRef,
      grip: { ...attributes, ...listeners },
      dragged: isDragging,
      style: {
        transform: transform ? `translate3d(0, ${Math.round(transform.y)}px, 0)` : undefined,
        transition: isDragging ? undefined : transition,
      },
    };
  }
}
