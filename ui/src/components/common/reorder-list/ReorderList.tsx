import { createContext, useContext, useRef, useState, type DOMAttributes, type MouseEvent, type ReactNode } from 'react';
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
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { GripVertical } from 'lucide-react';
import type { ReorderState } from './lib/interfaces/ReorderState';
import type { ReorderHandle } from '@/lib/interfaces/ReorderHandle';
import type { ReorderItemState } from './lib/interfaces/ReorderItemState';

// A drag starts once the pointer has moved 8px with the button held, so a click stays a
// click. Outside the components, as dnd-kit re-renders every item when they change.
const POINTER_OPTIONS = { activationConstraint: { distance: 8 } };
// From the keyboard, Space picks an item up and puts it down, the arrow keys move it,
// and Escape puts it back. Enter goes on doing what it did, such as opening the item.
const KEYBOARD_OPTIONS = {
  coordinateGetter: sortableKeyboardCoordinates,
  keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
};

// How the other items slide aside when dnd-kit doesn't say.
const SLIDE = 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)';

// A dragged item moves only up and down, and no further than the list's ends.
function upAndDownInList({ transform, activeNodeRect: item, containerNodeRect: list }: Parameters<Modifier>[0]) {
  if (!item || !list) return { ...transform, x: 0 };
  return { ...transform, x: 0, y: Math.max(list.top - item.top, Math.min(list.bottom - item.bottom, transform.y)) };
}

const ReorderContext = createContext<ReorderState>({ reorderable: false, droppedId: null, takeDropClick: () => false });

// A list whose items can be dragged into another order, each item in a ReorderItem:
// press an item and move the pointer 8px to pick it up, or press Space on its handle,
// then drop it where it goes. ids is the items' IDs in their order, and onReorder(ids)
// hands over the new order once one is dropped somewhere else; nameOf(id) names an item
// for screen readers, which hear each pick-up, move and drop. It draws no element of its
// own around them: put the items' container inside it, sized to the items, as the items
// move within it. With fewer than two items there's nothing to reorder, and no drag
// starts.
//
// While an item is dragged the pointer is a grabbing hand wherever it goes,
// held by a clear layer the list draws over the whole window, as ResizablePanel's drag
// does; the item follows the pointer at 60% and over the others, and they slide aside to
// make room. Dropped, the item takes its new place at once, and the click the browser
// sends on the drop doesn't open it.
interface ReorderListProps<Id extends UniqueIdentifier> {
  ids: Id[];
  nameOf: (id: Id) => string;
  onReorder: (ids: Id[]) => void;
  children: ReactNode;
}

export function ReorderList<Id extends UniqueIdentifier>({ ids, nameOf, onReorder, children }: ReorderListProps<Id>) {
  const sensors = useSensors(useSensor(PointerSensor, POINTER_OPTIONS), useSensor(KeyboardSensor, KEYBOARD_OPTIONS));
  const [reordering, setReordering] = useState(false);
  // The item just dropped, which takes its place without sliding there.
  const [droppedId, setDroppedId] = useState<UniqueIdentifier | null>(null);
  // The item whose drop the browser's next click comes from, until that click is over.
  const dropClick = useRef<UniqueIdentifier | null>(null);

  // dnd-kit's events carry the IDs this list gave it (items={ids}), typed only as its own
  // UniqueIdentifier, so each is one of ids.
  const own = (id: UniqueIdentifier) => id as Id;
  const position = (id: UniqueIdentifier) => `${ids.indexOf(own(id)) + 1} of ${ids.length}`;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(own(active.id))}, in place ${position(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${nameOf(own(active.id))} is in place ${position(over.id)}.` : undefined),
    onDragEnd: ({ active, over }) =>
      over ? `${nameOf(own(active.id))} dropped in place ${position(over.id)}.` : `${nameOf(own(active.id))} dropped where it was.`,
    onDragCancel: ({ active }) => `${nameOf(own(active.id))} put back in place ${position(active.id)}.`,
  };

  function handleDragStart() {
    setReordering(true);
  }

  function handleDragCancel() {
    setReordering(false);
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    dropClick.current = active.id;
    setTimeout(() => {
      if (dropClick.current === active.id) dropClick.current = null;
    }, 0);
    if (!over || active.id === over.id) {
      setReordering(false);
      return;
    }
    // The new order goes in before dnd-kit takes its offsets away, or the item would
    // flash back to its old place for a frame.
    flushSync(() => {
      onReorder(arrayMove(ids, ids.indexOf(own(active.id)), ids.indexOf(own(over.id))));
      setReordering(false);
      setDroppedId(active.id);
    });
    requestAnimationFrame(() => setDroppedId(null));
  }

  // Whether the click on item id is the one its drop sent, which then counts for
  // nothing.
  function takeDropClick(id: UniqueIdentifier) {
    if (dropClick.current !== id) return false;
    dropClick.current = null;
    return true;
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[upAndDownInList]}
      accessibility={{ announcements }}
      onDragStart={handleDragStart}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ReorderContext.Provider value={{ reorderable: ids.length > 1, droppedId, takeDropClick }}>
          {children}
        </ReorderContext.Provider>
      </SortableContext>
      {/* While an item is dragged, a clear layer over the whole window keeps the
          grabbing hand wherever the pointer goes, off the list too. It's put in the page's
          body, so nothing the list sits in can move or clip it. */}
      {reordering && createPortal(<div className="fixed inset-0 z-50 cursor-grabbing" />, document.body)}
    </DndContext>
  );
}

interface ReorderItemProps {
  id: UniqueIdentifier;
  children: (state: ReorderItemState) => ReactNode;
}

export function ReorderItem({ id, children }: ReorderItemProps) {
  const { reorderable, droppedId, takeDropClick } = useContext(ReorderContext);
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
        // sensors' activators, which take React's events: onPointerDown for the pointer
        // and onKeyDown for the keyboard.
        ...(listeners as Pick<DOMAttributes<HTMLElement>, 'onPointerDown' | 'onKeyDown'> | undefined),
        'aria-describedby': attributes['aria-describedby'],
        onClickCapture: handleClickCapture,
      }
    : {};

  return (
    <div
      ref={setNodeRef}
      data-reordering={isDragging || undefined}
      style={{
        // Only up and down, at whole pixels.
        transform: transform ? `translate3d(0, ${Math.round(transform.y)}px, 0)` : undefined,
        // The dragged item follows the pointer, and the dropped one lands at once.
        transition: isDragging || droppedId === id ? 'none' : (transition ?? SLIDE),
      }}
      className={isDragging ? 'relative z-10 opacity-60' : undefined}
    >
      {children({ reordering: isDragging, reorderable, handle })}
    </div>
  );
}

// The grip an item shows while it's being reordered: the look of ReorderButton's,
// lucide's 14px grip at Myna's 1.5 stroke in the chat's grey (64% of near-black), in a
// 24px box. Screen readers skip it.
export function ReorderGrip() {
  return (
    <span aria-hidden="true" className="flex size-6 items-center justify-center text-chat-muted">
      <GripVertical size={14} strokeWidth={1.5} />
    </span>
  );
}
