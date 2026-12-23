import { useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { Circle, Plus } from '@mynaui/icons-react';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// What makes tasks at the end of a list, as Jira's list and backlog do: a quiet button
// (label, such as Create task), which turns into a field for a new task's name. Enter adds
// the task (onCreate) and empties the field for the next one, so you can write several in
// a row; Escape, or leaving it empty, turns it back into the button.
//
// Its look: the button 36px tall, its + and words in 12px grey, near-black over a 4% tint
// while you point at it; the field a white box with a card's hairline, 36px tall, with an
// empty ring before the words, as a new task's row would have.
interface NewTaskFieldProps {
  label: string;
  onCreate: (name: string) => void;
}

export function NewTaskField({ label, onCreate }: NewTaskFieldProps) {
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

  if (typing) {
    return (
      <div className="flex h-9 items-center gap-2.5 rounded-md border border-border bg-card px-2.5">
        <Circle size={14} aria-hidden="true" className="shrink-0 text-passive" />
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
          className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-control text-foreground outline-none placeholder:text-passive"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleStart}
      className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
    >
      <Plus size={14} aria-hidden="true" />
      {label}
    </button>
  );
}
