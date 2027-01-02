import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent, type RefCallback } from 'react';
import type { Checkbox as RadixCheckbox } from 'radix-ui';
import { DeletedSessionNote } from '@/components/DeletedSessionNote';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { Checkbox } from '@/components/common/Checkbox';
import { ReorderableItem } from '@/components/common/lib/reorderableItem';
import { ReorderGrip } from '@/components/common/reorder-list/ReorderList';
import type { Project, Tab, Task } from '@/lib/bridge';
import type { TaskContents } from '@/lib/interfaces/TaskContents';
import { ConcurrencyLimitWords } from '@/lib/concurrencyLimitWords';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import { TaskFields } from '@/lib/task-fields/taskFields';
import { ToDoNote } from '@/lib/toDoNote';
import { FieldCells } from './components/field-cells/FieldCells';
import { OpenSessionButton } from './components/open-session-button/OpenSessionButton';
import { TaskMenu } from './components/TaskMenu';

// How long after a task was created its row is new, in ms: about as long as it lights up.
const NEW_FOR_MS = 1200;

// A task's row in the Tasks page's table, a field in each column: a checkbox that selects
// it (selected, onSelect), its ID, which says the day the task was created when you point
// at it, and whether Claude created it, its name, or "New task" while it has none, which
// opens its page (onOpen), its other fields, which you change in their cells (FieldCells,
// from projects, onChange), then, once Claude has picked the task up in a session
// (session), a button that opens that session (OpenSessionButton, onOpenSession), which
// says where it is in line while it waits its turn (positionInLine), or that the session
// was deleted (DeletedSessionNote), and a ⋮ whose menu edits the task, marks it as done or
// deletes it (TaskMenu, onDelete). What you do is reported with the task's ID, or the
// session's.
//
// As the user asked, a click on the row itself, such as on its ID or the empty space in a
// cell, rather than on one of its buttons, opens the task, as its name does (onOpen). With
// Ctrl or Cmd held, or while any row is selected (selecting), it checks or unchecks the row
// instead (onSelect), so once one row is checked, a click adds others to it. A Shift-click
// anywhere on it, its buttons included, selects every row from the one last checked or
// unchecked to this one (onSelectRange), and does nothing else.
//
// The row is dragged to another position in the ReorderList around it: press it anywhere
// but on the checkbox, a cell that opens a menu, the button that opens the session or the
// ⋮, and move the pointer 8px, or press Space on its name and move it with the arrow keys.
// A click on the name still opens the task, as does Enter.
//
// The row of a task just created lights up once (ArrivalGlow), and its name takes the
// focus, which brings the row into view, wherever sorting and grouping put it. While you
// add tasks by name, the focus stays in the last row instead (see CreateTaskRow). That of
// one Claude created only lights up, as you didn't ask for it to be shown, and may be reading
// another. The row also lights up as Claude starts on the task in its session (session, if it
// has one), together with the session's row in the sidebar (see SidebarTab).
//
// Its look: a 40px row with a hairline under it, the checkbox showing while you point at
// the row, while it has the keyboard's focus or once it's selected; the ID in 12px grey,
// the name in 13px medium near-black, underlined while you point at it, and the ⋮ always
// showing. Each starts where its column header does (see TaskColumns). A name too long for
// its column is truncated, on one line, or where the column leaves it less than 8rem, on
// two, which make the row taller. A selected row keeps a 7% tint; pointing at another tints
// it 4%. While the row can be dragged, the pointer over it is an open hand, closing while
// pressed; while it's dragged, it's over the others at 60%, keeps the look of a row you
// point at, and has the grip icon (ReorderGrip) in place of the ⋮, as a session in the
// sidebar does. Where the table is narrower than 42rem, the ID hides, its column narrowed
// to nothing (see ColumnLayout).
interface TaskRowProps {
  task: Task;
  projects: Project[];
  session?: Tab;
  positionInLine?: PositionInLine;
  selected: boolean;
  selecting: boolean;
  onSelect: (id: number, selected: boolean) => void;
  onSelectRange: (id: number) => void;
  onOpen: (id: number) => void;
  onOpenSession: (id: number) => void;
  onChange: (ids: number[], changes: Partial<TaskContents>) => void;
  onDelete: (ids: number[]) => void;
}

export function TaskRow({
  task,
  projects,
  session,
  positionInLine,
  selected,
  selecting,
  onSelect,
  onSelectRange,
  onOpen,
  onOpenSession,
  onChange,
  onDelete,
}: TaskRowProps) {
  const displayId = TaskFields.displayId(task);
  const { item, reordering, reorderable, handle } = ReorderableItem.useReorderableItem(task.id);
  const { ref: dragRef, onPointerDown: startDrag, ...dragProps } = handle;
  const nameRef = useRef<HTMLButtonElement>(null);
  // The name is both what takes the focus in a new row and where a drag from the keyboard
  // starts.
  const setNameRef = useCallback<RefCallback<HTMLButtonElement>>(
    (node) => {
      nameRef.current = node;
      dragRef?.(node);
    },
    [dragRef],
  );
  // The clock may have been set back since, which puts the task's time ahead of now.
  const isNew = !task.createdBy && Math.abs(Date.now() - task.createdAt) < NEW_FOR_MS;

  useEffect(() => {
    if (isNew && document.activeElement === document.body) nameRef.current?.focus();
  }, [isNew]);

  // Whether an event is on the row, rather than in a menu or a dialog that the row opened,
  // whose events reach the row too, as React hands an event on to what drew the element,
  // wherever on the page that is.
  function isInRow(event: MouseEvent<HTMLTableRowElement>) {
    return event.target instanceof Element && event.currentTarget.contains(event.target);
  }

  // A press on one of the row's other buttons is that button's.
  function handlePointerDown(event: PointerEvent<HTMLTableRowElement>) {
    if (!isInRow(event)) return;
    const button = event.target instanceof Element ? event.target.closest('button') : null;
    if (button && button !== nameRef.current) return;
    startDrag?.(event);
  }

  // A press with Shift held is the start of a Shift-click, so it neither starts a drag nor
  // opens a cell's menu, which opens on the press.
  function handlePointerDownCapture(event: PointerEvent<HTMLTableRowElement>) {
    if (event.shiftKey && isInRow(event)) event.stopPropagation();
  }

  // Shift would have the browser select the text between the two clicks.
  function handleMouseDown(event: MouseEvent<HTMLTableRowElement>) {
    if (event.shiftKey && isInRow(event)) event.preventDefault();
  }

  // Taken before the row's buttons get it, so a Shift-click on the name doesn't open the task.
  function handleClickCapture(event: MouseEvent<HTMLTableRowElement>) {
    if (!event.shiftKey || !isInRow(event)) return;
    event.preventDefault();
    event.stopPropagation();
    onSelectRange(task.id);
  }

  function handleClick(event: MouseEvent<HTMLTableRowElement>) {
    if (!isInRow(event)) return;
    if (event.target instanceof Element && event.target.closest('button')) return;
    if (selecting || event.ctrlKey || event.metaKey) onSelect(task.id, !selected);
    else onOpen(task.id);
  }

  function handleCheckedChange(state: RadixCheckbox.CheckedState) {
    onSelect(task.id, state === true);
  }

  function handleOpen() {
    onOpen(task.id);
  }

  // The row is relative only while it has the glow, which fills it and goes once it has
  // played, or while it's dragged, to be over the others though under the column headers,
  // as Chromium draws the lines around a selected row lighter when the row is.
  return (
    <tr
      {...item}
      data-logged-as={`task ${task.id}`}
      onPointerDownCapture={handlePointerDownCapture}
      onPointerDown={handlePointerDown}
      onMouseDown={handleMouseDown}
      onClickCapture={handleClickCapture}
      onClick={handleClick}
      className={[
        'group/row h-10 border-b border-divider has-[[data-arrival-glow]]:relative',
        reordering ? 'relative z-1 opacity-60' : '',
        reorderable ? 'cursor-grab select-none active:cursor-grabbing' : 'cursor-pointer',
        selected ? 'bg-interactive-active' : reordering ? 'bg-interactive-hover' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <td>
        <ArrivalGlow at={Math.max(task.createdAt, session?.taskStartedAt ?? 0)} />
        <span className={`flex justify-center ${selected || reordering ? '' : 'opacity-0 group-hover/row:opacity-100 has-[:focus-visible]:opacity-100'}`}>
          <Checkbox checked={selected} onCheckedChange={handleCheckedChange} aria-label={`Select ${displayId}`} />
        </span>
      </td>
      {/* A span in the cell clips the text, rather than the cell: Chromium draws the line
          under a cell that clips its own text lighter than under the rest of the row. */}
      <td className="pl-1.5 @max-2xl:invisible">
        <span title={`Created ${TaskFields.createdLabel(task)}`} className="block truncate text-small text-muted-foreground tabular-nums">
          {displayId}
        </span>
      </td>
      <td className="py-1.5 pr-3 pl-1.5">
        <div className="@container">
          <button
            ref={setNameRef}
            type="button"
            {...dragProps}
            onClick={handleOpen}
            className="max-w-full cursor-pointer text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline @min-[8rem]:block @min-[8rem]:truncate @max-[8rem]:line-clamp-2 @max-[8rem]:wrap-anywhere"
          >
            {task.name.trim() || 'New task'}
          </button>
        </div>
      </td>
      <FieldCells task={task} toDoNote={ToDoNote.of(task, session)} projects={projects} onChange={onChange} />
      <td className="pl-1.5">
        {session ? (
          <span className="flex">
            <OpenSessionButton
              displayId={displayId}
              session={session}
              inLine={positionInLine && ConcurrencyLimitWords.inLine(positionInLine)}
              onOpen={onOpenSession}
            />
          </span>
        ) : (
          task.sessionDeleted && <DeletedSessionNote inCell />
        )}
      </td>
      <td>
        <span className="flex justify-center">
          {reordering ? <ReorderGrip /> : <TaskMenu task={task} onOpen={onOpen} onChange={onChange} onDelete={onDelete} />}
        </span>
      </td>
    </tr>
  );
}
