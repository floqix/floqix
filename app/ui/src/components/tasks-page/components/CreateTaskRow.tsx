import { useRef, useState, type ChangeEvent, type FocusEvent, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { Plus } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { TaskColumns } from '@/components/tasks-page/lib/task-columns/taskColumns';
import { NoStatus } from '@/lib/task-status/noStatus';
import { TaskFields } from '@/lib/taskFields';

// Where the page's sessionStorage, which lasts until the app closes, keeps a name you've
// typed and not created a task from yet.
const NAME_KEY = 'task-by-name';

// The last row of the Tasks page's table, across every column, which creates tasks there
// one after another, as Jira's list does, with nothing but their names: a quiet button,
// Add a task by name, which turns into a field with Create task at its end. Create task,
// or Enter, creates the task (onCreate) and empties the field for the next one; Escape, or
// leaving it empty, turns it back into the button. Leave the page with a name in it, and
// the name is there when you come back.
//
// Its look: the button 36px tall, its + and words in 12px grey, near-black over a 4% tint
// while you point at it; the field a white box with a card's hairline, 36px tall, with the
// icon of No status before the words, as a new task has none, and a page's near-black
// button 4px in from its end. Both keep to the table's columns (see TaskColumns): the +
// and the icon are centred under the checkboxes, and the name you type is under the tasks'
// names, where its row will have it.
interface CreateTaskRowProps {
  onCreate: (name: string) => void;
}

export function CreateTaskRow({ onCreate }: CreateTaskRowProps) {
  // The name in the field, left out while the row is just the button.
  const [name, setName] = useState(() => sessionStorage.getItem(NAME_KEY) ?? undefined);
  const inputRef = useRef<HTMLInputElement>(null);

  function keepName(next?: string) {
    setName(next);
    if (next) sessionStorage.setItem(NAME_KEY, next);
    else sessionStorage.removeItem(NAME_KEY);
  }

  function handleStart() {
    keepName('');
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    keepName(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    keepName();
  }

  // The cursor goes back to the field, for the next task's name. The new task's row pushes
  // it down, in a long table out of sight, so it's brought back into view.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    inputRef.current?.focus();
    const typed = name?.trim();
    if (!typed) return;
    flushSync(() => {
      onCreate(typed);
      keepName('');
    });
    inputRef.current?.scrollIntoView({ block: 'nearest' });
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    if (!name?.trim() && !event.currentTarget.contains(event.relatedTarget)) keepName();
  }

  // A press on the box beside the name, or on Create task, leaves the cursor in the name:
  // losing it would turn an empty field back into the button.
  function handleMouseDown(event: MouseEvent<HTMLTableRowElement>) {
    if (event.target instanceof HTMLInputElement) return;
    event.preventDefault();
    inputRef.current?.focus();
  }

  if (name === undefined) {
    return (
      <tr>
        <td colSpan={TaskColumns.SPAN} className="pt-1">
          <button
            type="button"
            onClick={handleStart}
            className="flex h-9 w-full cursor-pointer items-center rounded-md text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
          >
            <span style={{ width: TaskColumns.CHECKBOX_WIDTH }} className="flex shrink-0 justify-center">
              <Plus size={14} aria-hidden="true" />
            </span>
            <span className="pl-1.5">Add a task by name</span>
          </button>
        </td>
      </tr>
    );
  }

  return (
    <tr onMouseDown={handleMouseDown} className="relative cursor-text">
      <td className="pt-1">
        {/* The field's box, drawn behind the row's cells, as a table's row can't have round
            corners of its own. */}
        <span aria-hidden="true" className="absolute inset-x-0 top-1 bottom-0 rounded-md border border-border bg-card" />
        <span className="relative flex justify-center">
          <StatusIcon status={new NoStatus()} />
        </span>
      </td>
      {/* The ID's column, empty, as a task has no ID until it's created. */}
      <td />
      <td colSpan={TaskColumns.SPAN - 2} className="relative pt-1 pr-1 pl-1.5">
        <form onSubmit={handleSubmit} onBlur={handleBlur} className="flex h-9 items-center gap-2">
          {/* It takes the cursor as you open it, but not when the page opens with a name
              already in it. */}
          <input
            ref={inputRef}
            autoFocus={name === ''}
            aria-label="New task's name"
            value={name}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            maxLength={TaskFields.MAX_NAME}
            autoComplete="off"
            placeholder="What needs doing?"
            className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-control text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
          />
          <button type="submit" className={PageButtons.PRIMARY_SM}>
            Create task
          </button>
        </form>
      </td>
    </tr>
  );
}
