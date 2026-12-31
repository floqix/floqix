import { Circle, CornerDownLeft } from '@mynaui/icons-react';
import { useSortable } from '@dnd-kit/sortable';
import { DeleteButton } from '@/components/common/DeleteButton';
import { EditButton } from '@/components/common/EditButton';
import { ReorderButton } from '@/components/common/ReorderButton';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { ReorderableQueue } from '../lib/reorderableQueue';

// A queued message over the text box: a small ring, the message on one line (all of it
// in its tooltip; its files' names when it's only files), and its actions. Steer, while
// Claude works (canSteer), sends it into Claude's turn (see QueuedMessages); on the next
// message to go (next), it shows the ↵ of Ctrl/Cmd+Enter, which steers it from the empty
// text box, and the others keep the space, so every Steer is as wide. Edit (EditButton)
// opens it in the text box; Delete (DeleteButton) takes it out of the queue; each waits
// while it can't be (canEdit, canDelete). The drag handle (ReorderButton), while two or
// more are queued (showDragHandle), drags it to another position, or picks it up from the
// keyboard with Space, moves it with the arrow keys and drops it with Space, Escape
// putting it back. While it's being steered (steering) its buttons wait, and a line under
// it says so; a line in orange-red says why a steer failed (error).
//
// Its look: 40px tall, 12px in at the sides, the ring 12px in the chat's grey, 10px
// before 12px text in near-black. Steer is a quiet 28px text button: 12px text in the
// grey after a 14px icon, turning near-black on hover or keyboard focus, on a 4% fill
// that starts 4px inside its 8px corners and grows to its edge over 150ms, and goes at
// once when the pointer leaves; pressing deepens it to 7%. The colour changes at once.
// A row being dragged fades to 60%. The colours are explained in Sidebar.tsx.
interface QueuedRowProps {
  message: QueuedMessage;
  next: boolean;
  canSteer: boolean;
  canEdit: boolean;
  canDelete: boolean;
  steering: boolean;
  error?: string;
  showDragHandle: boolean;
  onSteer: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function QueuedRow({
  message,
  next,
  canSteer,
  canEdit,
  canDelete,
  steering,
  error,
  showDragHandle,
  onSteer,
  onEdit,
  onDelete,
}: QueuedRowProps) {
  const { attributes, listeners, setActivatorNodeRef, setNodeRef, transform, transition, isDragging } = useSortable({
    id: message.id,
    disabled: !showDragHandle,
  });
  const text = message.text.trim();
  const summary = text || message.files.map((file) => file.name).join(', ');

  function handleSteer() {
    onSteer(message.id);
  }

  function handleEdit() {
    onEdit(message.id);
  }

  function handleDelete() {
    onDelete(message.id);
  }

  return (
    <div
      ref={setNodeRef}
      data-dragging={isDragging || undefined}
      style={ReorderableQueue.rowStyle(isDragging, transform?.y, transition)}
      className={`w-full min-w-0 overflow-hidden bg-card ${isDragging ? 'relative z-10 cursor-grabbing opacity-60' : ''}`}
    >
      <div className="flex h-10 w-full min-w-0 items-center gap-2.5 overflow-hidden px-3">
        <Circle
          size={12}
          viewBox="1.2 1.2 21.6 21.6"
          stroke={1.35}
          aria-hidden="true"
          className="shrink-0 text-chat-muted"
        />
        <p className="min-w-0 flex-1 truncate text-small-relaxed text-foreground" title={summary}>
          {summary}
        </p>
        <div className="flex shrink-0 items-center gap-0.5 whitespace-nowrap">
          {canSteer && !steering && (
            <button
              type="button"
              onClick={handleSteer}
              aria-label="Steer this queued message into the running turn"
              title="Steer into running turn"
              className="relative isolate inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 text-small whitespace-nowrap text-chat-muted outline-none select-none transition-none before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:text-foreground focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
            >
              <span
                aria-hidden="true"
                className={`inline-flex shrink-0 items-center text-chat-muted ${next ? '' : 'opacity-0'}`}
              >
                <CornerDownLeft size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
              </span>
              Steer
            </button>
          )}
          <EditButton label="Edit queued message" disabled={steering || !canEdit} onEdit={handleEdit} />
          <DeleteButton label="Delete queued message" disabled={steering || !canDelete} onDelete={handleDelete} />
          {showDragHandle && (
            <ReorderButton
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              label="Drag to reorder queued message"
              disabled={steering}
            />
          )}
        </div>
      </div>
      {steering && !error && (
        <p role="status" className="px-3 pb-2 text-small text-chat-muted">
          Steering into the running turn…
        </p>
      )}
      {error && (
        <p role="status" className="px-3 pb-2 text-small text-warning">
          {error}
        </p>
      )}
    </div>
  );
}
