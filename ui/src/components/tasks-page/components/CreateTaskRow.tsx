import { useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { Plus } from '@mynaui/icons-react';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// The last row of the Tasks page's table, across every column (columns), which adds tasks
// there one after another, as Jira's list does: a quiet button, Create task, which turns
// into a field for a new task's name. Enter adds the task (onCreate) and empties the field
// for the next one; Escape, or leaving it empty, turns it back into the button.
//
// Its look: the button 36px tall, its + and words in 12px grey, near-black over a 4% tint
// while you point at it; the field a white box with a card's hairline, 36px tall, with the
// icon of No status before the words, as a new task has none.
interface CreateTaskRowProps {
  columns: number;
  onCreate: (name: string) => void;
}

export function CreateTaskRow({ columns, onCreate }: CreateTaskRowProps) {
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

  return (
    <tr>
      <td colSpan={columns} className="pt-1">
        {typing ? (
          <div className="flex h-9 items-center gap-2.5 rounded-md border border-border bg-card px-2.5">
            <StatusIcon status="none" />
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
              className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-control text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={handleStart}
            className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
          >
            <Plus size={14} aria-hidden="true" />
            Create task
          </button>
        )}
      </td>
    </tr>
  );
}
