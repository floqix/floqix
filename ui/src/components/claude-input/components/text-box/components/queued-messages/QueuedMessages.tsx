import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { QueuedRow } from './components/QueuedRow';
import { SteerMessage } from './steerMessage';

// How many rows the open list shows before it scrolls.
const VISIBLE_ROWS = 5;

// A dragged row moves only up and down, and no further than the list's ends.
function upAndDownInList({ transform, activeNodeRect: row, containerNodeRect: list }: Parameters<Modifier>[0]) {
  if (!row || !list) return { ...transform, x: 0 };
  return { ...transform, x: 0, y: Math.max(list.top - row.top, Math.min(list.bottom - row.bottom, transform.y)) };
}

// The messages you sent while Claude worked, waiting their turn (messages, the next
// first; ClaudeInput keeps the queue), over the text box. A header counts them,
// "2 Queued Messages", with "· editing" while you edit one (editingId). Each row is a
// message with its actions (see QueuedRow): Edit and Delete report through onEdit(id)
// and onDelete(id), and dragging rows into another order reports the new order of IDs
// through onReorder(ids).
//
// Steering a message into the turn Claude is working on happens here. While Claude works
// on a run (runId, null while it doesn't), Steer on a row, except the one being edited,
// sends its message into the run (see SteerMessage.send), and so does Ctrl/Cmd+Enter in the
// empty text box for the next message: each of those presses comes from TextBox as a new
// steerNextRequest.
// A message on its way keeps its place, and its row says so; once it's gone,
// onSteered(message) hands it over, with when it went (at), to leave the queue and show
// in the conversation. One that can't go stays, with the reason under it, until Claude's
// turn ends and the queue goes on.
//
// Its look: a white box with 20px corners and an 8% near-black edge, 16px narrower than
// the text box on each side and 8px above it. Its header is 12px medium text in the
// chat's grey, darkening on hover. A 14px chevron (CollapseChevron) before the count
// folds the whole list away, as the user chose, leaving only the header, and opens it
// again; it points right while folded. Open, the box keeps the room of its header and
// one row over the text box, folded only its header's (QueuedMessages.css); open with
// more, it grows up over the conversation, up to five rows, and then its list scrolls,
// keeping the newest in view as they come.
interface QueuedMessagesProps {
  messages: QueuedMessage[];
  editingId: string | null;
  runId: string | null;
  steerNextRequest: symbol | undefined;
  onSteered: (message: QueuedMessage & { at: number }) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onReorder: (ids: string[]) => void;
}

export function QueuedMessages({
  messages,
  editingId,
  runId,
  steerNextRequest,
  onSteered,
  onEdit,
  onDelete,
  onReorder,
}: QueuedMessagesProps) {
  const [open, setOpen] = useState(true);
  const [dragging, setDragging] = useState(false);
  // The messages on their way into Claude's turn, by ID, and why steering one failed.
  const [steeringIds, setSteeringIds] = useState(() => new Set<string>());
  const [errors, setErrors] = useState<Record<string, string>>({});
  // The press of Ctrl/Cmd+Enter that last steered the next message.
  const steeredNextFor = useRef(steerNextRequest);
  const listRef = useRef<HTMLDivElement>(null);
  const sensors = useSensors(
    // A press that moves less than 4px is a click, not a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const count = messages.length;
  const ids = messages.map((message) => message.id);
  const canSteer = runId !== null;

  useEffect(() => {
    const list = listRef.current;
    if (open && count >= VISIBLE_ROWS && list) list.scrollTop = list.scrollHeight;
  }, [count, open]);

  // Once Claude's turn ends, the queued messages go next, so why a steer failed no
  // longer matters.
  useEffect(() => {
    if (!canSteer) setErrors({});
  }, [canSteer]);

  // Each new press steers the next message once: this runs again whenever the tab is
  // shown, which mustn't steer it again.
  useEffect(() => {
    if (steerNextRequest === steeredNextFor.current) return;
    steeredNextFor.current = steerNextRequest;
    if (count > 0) steer(messages[0].id);
  }, [steerNextRequest]);

  // Steers a queued message into Claude's turn. It leaves the queue once it's on its way;
  // if it can't go, it stays in its place with the reason.
  async function steer(id: string) {
    const message = messages.find((queued) => queued.id === id);
    if (!message || runId === null || steeringIds.has(id)) return;
    setErrors(({ [id]: _, ...rest }) => rest);
    setSteeringIds((current) => new Set(current).add(id));
    const { error } = await SteerMessage.send(runId, message, onSteered);
    setSteeringIds((current) => {
      const rest = new Set(current);
      rest.delete(id);
      return rest;
    });
    if (error) setErrors((current) => ({ ...current, [id]: error }));
  }

  function handleToggle() {
    setOpen(!open);
  }

  function handleDragStart() {
    setDragging(true);
  }

  function handleDragCancel() {
    setDragging(false);
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setDragging(false);
    if (!over || active.id === over.id) return;
    // dnd-kit's events carry the IDs the list gave it (items={ids}), the messages' own,
    // which are strings, though it types them only as its own UniqueIdentifier.
    onReorder(arrayMove(ids, ids.indexOf(active.id as string), ids.indexOf(over.id as string)));
  }

  // While a row is dragged, from its grip, which has the focus, Escape puts it back:
  // dnd-kit does that, listening on the document. It's the drag's alone, so it's marked
  // as taken, and the chat doesn't stop Claude with it as well (see handleKeyDown in
  // ClaudeInput.tsx).
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (dragging && event.key === 'Escape') event.preventDefault();
  }

  return (
    <div
      onKeyDown={handleKeyDown}
      data-folded={!open || undefined}
      className="queued-messages-slot relative z-10 mx-auto mb-2 w-[calc(100%-2rem)]"
    >
      <div
        data-dragging={dragging || undefined}
        className="queued-messages overflow-hidden rounded-[20px] border border-border bg-card"
      >
        <button
          type="button"
          aria-expanded={open}
          onClick={handleToggle}
          className="group/dock-toggle flex w-full cursor-pointer items-center gap-2 bg-card px-3 py-2 text-left outline-none"
        >
          <CollapseChevron open={open} tone="chat" />
          <span className="text-small font-medium text-chat-muted group-hover/dock-toggle:text-foreground">
            {count} Queued {count === 1 ? 'Message' : 'Messages'}
            {editingId ? ' · editing' : ''}
          </span>
        </button>
        {open && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[upAndDownInList]}
            onDragStart={handleDragStart}
            onDragCancel={handleDragCancel}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={ids} strategy={verticalListSortingStrategy}>
              <div ref={listRef} className="queued-messages-list">
                {messages.map((message, index) => (
                  <QueuedRow
                    key={message.id}
                    message={message}
                    next={index === 0}
                    canSteer={canSteer && message.id !== editingId}
                    steering={steeringIds.has(message.id)}
                    error={errors[message.id]}
                    showGrip={count > 1}
                    onSteer={steer}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
