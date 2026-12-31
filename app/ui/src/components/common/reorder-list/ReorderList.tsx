import { useState, type ReactNode } from 'react';
import { createPortal, flushSync } from 'react-dom';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type Modifier,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { GripVertical } from 'lucide-react';
import { ReorderableItem } from '@/components/common/lib/reorderableItem';
import { DragEscape } from './lib/dragEscape';
import { DropClick } from './lib/dropClick';
import type { ReorderItemState } from './lib/ReorderItemState';

// A drag starts once the pointer has moved 8px with the button held, so a click stays a
// click. Outside the components, as dnd-kit re-renders every item when they change.
const POINTER_OPTIONS = { activationConstraint: { distance: 8 } };
// From the keyboard, Space picks an item up and puts it down, the arrow keys move it,
// and Escape puts it back. Enter goes on doing what it did, such as opening the item.
const KEYBOARD_OPTIONS = {
  coordinateGetter: sortableKeyboardCoordinates,
  keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
};

// A dragged item moves only up and down, and no further than the list's ends.
function upAndDownInList({ transform, activeNodeRect: item, containerNodeRect: list }: Parameters<Modifier>[0]) {
  if (!item || !list) return { ...transform, x: 0 };
  return { ...transform, x: 0, y: Math.max(list.top - item.top, Math.min(list.bottom - item.bottom, transform.y)) };
}

// A list whose items can be dragged into another order, each item in a ReorderItem, or
// moving its own element, as a table's row does (see ReorderableItem): press an item and move
// the pointer 8px to pick it up, or press Space on its handle, then drop it where it goes.
// ids is the items' IDs in their order, and nameOf(id) names an item for screen readers,
// which hear each pick-up, move and drop. Once one is dropped somewhere else,
// onReorder(ids, id, overId) hands over the new order, with the ID of the one dropped (id)
// and of the one whose position it took (overId), as the list may show only some of what
// it's kept in. It draws no element of its own around or among them, so it can go in a
// table: put the items' container inside it, sized to the items, as the items move within
// it. While it's disabled, such as while something else sorts the items, no drag starts,
// nor with fewer than two of them, as there's nothing to reorder.
//
// While an item is dragged the pointer is a grabbing hand wherever it goes,
// held by a clear layer the list draws over the whole window, as ResizeHandle's drag
// does; the item follows the pointer at 60% and over the others, and they slide aside to
// make room. Dropped, the item takes its new place at once, and the click the browser
// sends on the drop doesn't open it.
interface ReorderListProps<Id extends UniqueIdentifier> {
  ids: Id[];
  nameOf: (id: Id) => string;
  disabled?: boolean;
  onReorder: (ids: Id[], id: Id, overId: Id) => void;
  children: ReactNode;
}

export function ReorderList<Id extends UniqueIdentifier>({ ids, nameOf, disabled = false, onReorder, children }: ReorderListProps<Id>) {
  const sensors = useSensors(useSensor(PointerSensor, POINTER_OPTIONS), useSensor(KeyboardSensor, KEYBOARD_OPTIONS));
  const [reordering, setReordering] = useState(false);
  // The item just dropped, which takes its place without sliding there.
  const [droppedId, setDroppedId] = useState<UniqueIdentifier>();
  const dropClick = DropClick.useDropClick();
  DragEscape.useDragEscape(reordering);

  // dnd-kit's events carry the IDs this list gave it (items={ids}), typed only as its own
  // UniqueIdentifier, so each is one of ids.
  const own = (id: UniqueIdentifier) => id as Id;
  const position = (id: UniqueIdentifier) => `${ids.indexOf(own(id)) + 1} of ${ids.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(own(active.id))}, in position ${position(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${nameOf(own(active.id))} is in position ${position(over.id)}.` : undefined),
    // The new order is in by then (see handleDragEnd), so the item is where it was dropped.
    onDragEnd: ({ active }) => `${nameOf(own(active.id))} dropped in position ${position(active.id)}.`,
    onDragCancel: ({ active }) => `${nameOf(own(active.id))} returned to position ${position(active.id)}.`,
  };

  function handleDragStart() {
    setReordering(true);
  }

  function handleDragCancel() {
    setReordering(false);
  }

  // The items may have changed during the drag, as a task does when Claude sets its status,
  // so a drop counts only while both the item and the one it's over are still in the list.
  function handleDragEnd({ active, over }: DragEndEvent) {
    dropClick.dropped(active.id);
    const from = ids.indexOf(own(active.id));
    const to = over ? ids.indexOf(own(over.id)) : -1;
    if (from === -1 || to === -1 || from === to) {
      setReordering(false);
      return;
    }
    // The new order goes in before dnd-kit takes its offsets away, or the item would
    // flash back to its old place for a frame.
    flushSync(() => {
      onReorder(arrayMove(ids, from, to), ids[from], ids[to]);
      setReordering(false);
      setDroppedId(active.id);
    });
    requestAnimationFrame(() => setDroppedId(undefined));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[upAndDownInList]}
      // What it has screen readers read goes in the page's body, as it would be out of
      // place among the items of a table.
      accessibility={{ announcements, container: document.body }}
      onDragStart={handleDragStart}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ReorderableItem.Context.Provider value={{ reorderable: !disabled && ids.length > 1, droppedId, takeDropClick: dropClick.take }}>
          {children}
        </ReorderableItem.Context.Provider>
      </SortableContext>
      {/* While an item is dragged, a clear layer over the whole window keeps the
          grabbing hand wherever the pointer goes, off the list too. It's put in the page's
          body, so nothing the list sits in can move or clip it. */}
      {reordering && createPortal(<div className="fixed inset-0 z-50 cursor-grabbing" />, document.body)}
    </DndContext>
  );
}

// One item of a ReorderList (id, its ID there). It draws a box around the item, which moves
// as the item is dragged, and hands children a function's worth of state to draw the item
// with: children({ reordering, reorderable, handle }) (see ReorderItemState).
interface ReorderItemProps {
  id: UniqueIdentifier;
  children: (state: ReorderItemState) => ReactNode;
}

export function ReorderItem({ id, children }: ReorderItemProps) {
  const { item, reordering, reorderable, handle } = ReorderableItem.useReorderableItem(id);

  return (
    <div {...item} data-reordering={reordering || undefined} className={reordering ? 'relative z-10 opacity-60' : undefined}>
      {children({ reordering, reorderable, handle })}
    </div>
  );
}

// The grip icon an item shows while it's being reordered: the look of ReorderButton's,
// lucide's 14px grip icon at Myna's 1.5 stroke in the chat's grey (64% of near-black), in
// a 24px box. Screen readers skip it.
export function ReorderGrip() {
  return (
    <span aria-hidden="true" className="flex size-6 items-center justify-center text-chat-muted">
      <GripVertical size={14} strokeWidth={1.5} />
    </span>
  );
}
