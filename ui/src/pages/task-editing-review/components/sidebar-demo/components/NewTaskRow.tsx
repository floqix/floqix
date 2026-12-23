import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { TaskMark } from '@/pages/task-editing-review/components/TaskMark';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// The row the + beside Tasks adds at the end of its list, with a field for the new
// task's name, as a session's title turns into a field while you rename it (see
// RenameField). Enter keeps the name through onAdd(name); clicking away keeps it too,
// through onKeep(name); Escape, or either with nothing typed, calls onCancel, and the
// row goes.
//
// Its look: a task's row (see TaskRow), with its mark, tinted 7% as a selected row is,
// and the field just the text, 14px in near-black, with "Task name" in grey while it's
// empty, and no box, so the name looks typed into the row.
interface NewTaskRowProps {
  onAdd: (name: string) => void;
  onKeep: (name: string) => void;
  onCancel: () => void;
}

export function NewTaskRow({ onAdd, onKeep, onCancel }: NewTaskRowProps) {
  const [name, setName] = useState('');
  // Enter and Escape end the typing, and the blur that comes after mustn't end it again.
  const ended = useRef(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      ended.current = true;
      const trimmed = name.trim();
      if (trimmed) onAdd(trimmed);
      else onCancel();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      ended.current = true;
      onCancel();
    }
  }

  function handleBlur() {
    if (ended.current) return;
    const trimmed = name.trim();
    if (trimmed) onKeep(trimmed);
    else onCancel();
  }

  return (
    <div className="relative flex h-8 w-full shrink-0 items-center gap-1.5 rounded-lg bg-interactive-active pr-2.5 pl-1.5">
      <TaskMark />
      <input
        autoFocus
        aria-label="New task's name"
        value={name}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        maxLength={MAX_NAME}
        autoComplete="off"
        placeholder="Task name"
        className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-label text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-muted-foreground"
      />
    </div>
  );
}
