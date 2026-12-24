import { useState, type ChangeEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { Plus } from '@mynaui/icons-react';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { TaskColumns } from '@/components/tasks-page/lib/taskColumns';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// The last row of the Tasks page's table, across every column, which adds tasks there one
// after another, as Jira's list does: a quiet button, Create task, which turns into a
// field for a new task's name. Enter adds the task (onCreate) and empties the field for
// the next one; Escape, or leaving it empty, turns it back into the button.
//
// Its look: the button 36px tall, its + and words in 12px grey, near-black over a 4% tint
// while you point at it; the field a white box with a card's hairline, 36px tall, with the
// icon of No status before the words, as a new task has none. Both keep to the table's
// columns (see TaskColumns): the + and the icon are centred under the checkboxes, and the
// name you type is under the tasks' names, where its row will have it.
interface CreateTaskRowProps {
  onCreate: (name: string) => void;
}

export function CreateTaskRow({ onCreate }: CreateTaskRowProps) {
  const [typing, setTyping] = useState(false);
  const [name, setName] = useState('');

  function handleStart() {
    setTyping(true);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && name.trim()) {
      event.preventDefault();
      onCreate(name.trim());
      setName('');
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setName('');
      setTyping(false);
    }
  }

  function handleBlur() {
    if (!name.trim()) setTyping(false);
  }

  // A press on the box beside the name keeps the cursor in it: losing it would turn the
  // field back into the button.
  function handleMouseDown(event: MouseEvent<HTMLTableRowElement>) {
    if (!(event.target instanceof HTMLInputElement)) event.preventDefault();
  }

  if (!typing) {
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
            <span className="pl-1.5">Create task</span>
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
          <StatusIcon status="none" />
        </span>
      </td>
      {/* The ID's column, empty, as a task has no ID until it's added. */}
      <td />
      <td colSpan={TaskColumns.SPAN - 2} className="relative pt-1 pr-2.5 pl-1.5">
        <input
          autoFocus
          aria-label="New task's name"
          value={name}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          maxLength={MAX_NAME}
          autoComplete="off"
          placeholder="What needs doing? Enter adds it; Escape stops."
          className="block h-9 w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-control text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
        />
      </td>
    </tr>
  );
}
