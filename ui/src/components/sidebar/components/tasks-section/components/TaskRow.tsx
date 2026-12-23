import { useRef, useState } from 'react';
import { Circle, Trash } from '@mynaui/icons-react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';

// How the mark draws Myna's icon, as a tab's status mark does: 12px, cropped to the
// 18-unit frame Myna draws in, with the stroke thinned to match.
const MARK = { size: 12, viewBox: '1.2 1.2 21.6 21.6', stroke: 1.35 };

// A task's row under Tasks, drawn as a session's row is (see SidebarTab): a mark, an
// empty ring in light grey (passive), as a task is only written down for now, then the
// task's name, or "New task" while it has none. The mark takes the room a session's
// status mark takes, so a task's name starts where a session's title does. A click on
// the row opens the task's page through onOpen; while it's open (selected), the row keeps
// a 7% tint and its name is near-black.
//
// Pointing at the row shows a trash at its end, as a session's row does, which says
// "Delete task" when you point at it, and asks first (ConfirmDialog), then calls
// onDelete. As on a session's row, the trash waits unseen at 80% of its size and shows at
// full size, with no fade, while you point at the row with a mouse or keyboard focus is
// anywhere in it, and the name then stops 36px short of the row's end, clear of it.
// Pointing at the row tints it 4% and darkens the name at once; keyboard focus tints it
// alone, with no focus ring. The pointer is a hand over it. Screen readers hear the name.
interface TaskRowProps {
  name: string;
  selected: boolean;
  onOpen: () => void;
  onDelete: () => void;
}

export function TaskRow({ name, selected, onOpen, onDelete }: TaskRowProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const openRef = useRef<HTMLButtonElement>(null);
  const shownName = name.trim() || 'New task';

  function handleClick() {
    onOpen();
  }

  function handleDeleteRequest() {
    setConfirmingDelete(true);
  }

  function handleDeleteConfirm() {
    setConfirmingDelete(false);
    onDelete();
  }

  return (
    <>
      <div
        data-task-row=""
        className={[
          'group/task relative flex h-8 w-full shrink-0 rounded-lg',
          selected ? 'bg-interactive-active' : 'has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover',
        ].join(' ')}
      >
        <button
          ref={openRef}
          type="button"
          aria-current={selected || undefined}
          aria-label={shownName}
          onClick={handleClick}
          className={[
            'relative flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded-lg pr-2.5 pl-1.5 text-left text-label outline-none group-has-[:focus-visible]/task:pr-[36px] [@media(hover:hover)_and_(pointer:fine)]:group-hover/task:pr-[36px]',
            selected ? 'text-foreground' : 'text-muted-foreground group-hover/task:text-foreground',
          ].join(' ')}
        >
          <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center px-1.5">
            <Circle {...MARK} className="-mx-0.5 shrink-0 text-passive" />
          </span>
          <span className="min-w-0 flex-1 truncate">{shownName}</span>
        </button>
        <span className="pointer-events-none absolute inset-y-0 right-1 flex scale-80 items-center opacity-0 group-has-[:focus-visible]/task:pointer-events-auto group-has-[:focus-visible]/task:scale-100 group-has-[:focus-visible]/task:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover/task:pointer-events-auto [@media(hover:hover)_and_(pointer:fine)]:group-hover/task:scale-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover/task:opacity-100">
          <IconButton label="Delete task" tooltip="Delete task" onClick={handleDeleteRequest}>
            <Trash size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
          </IconButton>
        </span>
      </div>
      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        title="Are you sure you want to delete this task?"
        description="This can't be undone."
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        returnFocusTo={openRef}
      />
    </>
  );
}
