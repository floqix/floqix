import { useState, type KeyboardEvent } from 'react';
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { ChevronTones } from '@/components/common/lib/chevron-tone/chevronTones';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { QueuedRow } from './components/QueuedRow';
import { QueueScroll } from './lib/queueScroll';
import { ReorderableQueue } from './lib/reorderableQueue';
import { SteeredMessages } from './lib/steeredMessages';

// The messages you sent while Claude worked, waiting their turn (messages, the next
// first; ClaudeInput keeps the queue), over the text box. A header counts them,
// "2 Queued Messages", with "· editing" while you edit one (editingId). Each row is a
// message with its actions (see QueuedRow): Edit and Delete report through onEdit(id)
// and onDelete(id), and dragging rows into another order reports the new order of IDs
// through onReorder(ids). While you dictate into the text box (dictating), what you say
// has to go where you began, so no edit can begin, nor can the one under way end by its
// message's Delete.
//
// Steering a message into the turn Claude is working on happens here. While Claude works
// on a run (runId, left out while it doesn't), Steer on a row, except the one being edited,
// sends its message into the run (see SteeredMessages), and so does Ctrl/Cmd+Enter in the
// empty text box for the next message: TextBox gives each of those presses a new ID, in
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
  editingId?: string;
  dictating: boolean;
  runId?: string;
  steerNextRequest: number;
  onSteered: (message: QueuedMessage & { at: number }) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onReorder: (ids: string[]) => void;
}

export function QueuedMessages({
  messages,
  editingId,
  dictating,
  runId,
  steerNextRequest,
  onSteered,
  onEdit,
  onDelete,
  onReorder,
}: QueuedMessagesProps) {
  const [open, setOpen] = useState(true);
  const [dragging, setDragging] = useState(false);
  const sensors = ReorderableQueue.useSensors();
  const count = messages.length;
  const ids = messages.map((message) => message.id);
  const canSteer = runId !== undefined;
  // The open list keeps the newest in view as they come (see QueueScroll).
  const listRef = QueueScroll.useNewestInView(count, open);
  // Which messages are on their way into Claude's turn, and why one couldn't go (see
  // SteeredMessages).
  const steered = SteeredMessages.useSteeredMessages(messages, steerNextRequest, onSteered, runId);

  function handleSteer(id: string) {
    const message = messages.find((queued) => queued.id === id);
    if (message) void steered.steer(message, onSteered, runId);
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

  function handleDragEnd(event: DragEndEvent) {
    setDragging(false);
    const order = ReorderableQueue.orderAfter(ids, event);
    if (order) onReorder(order);
  }

  // While a row is dragged, from its drag handle, which has the focus, Escape puts it
  // back: dnd-kit does that, listening on the document. It's the drag's alone, so it's
  // marked as taken, and the chat doesn't stop Claude with it as well (see handleKeyDown
  // in ClaudeInput.tsx).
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
          className="group/queue-toggle flex w-full cursor-pointer items-center gap-2 bg-card px-3 py-2 text-left outline-none"
        >
          <CollapseChevron open={open} tone={ChevronTones.CHAT} />
          <span className="text-small font-medium text-chat-muted group-hover/queue-toggle:text-foreground">
            {count} Queued {count === 1 ? 'Message' : 'Messages'}
            {editingId ? ' · editing' : ''}
          </span>
        </button>
        {open && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[ReorderableQueue.upAndDownInList]}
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
                    canEdit={!dictating}
                    canDelete={!dictating || message.id !== editingId}
                    steering={steered.isUnderWay(message.id)}
                    error={steered.errorOf(message.id)}
                    showDragHandle={count > 1}
                    onSteer={handleSteer}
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
