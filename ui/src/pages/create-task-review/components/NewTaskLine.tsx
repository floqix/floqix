import { useRef, type ChangeEvent, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { Circle, Plus } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { TaskText } from '@/pages/create-task-review/lib/taskText';

// The last line of the table in A and B, which adds tasks by name, one after another, as
// the app's Create task row does (see CreateTaskRow), but with a button that finishes one:
// a quiet button, Add a task by name, which turns into a field with Create task at its
// end. Create task, or Enter, adds the task and empties the field for the next; Escape,
// or leaving it empty, turns it back. A name you leave half typed is still there when you
// come back to the page, where the app's row loses it (demo).
//
// Its look: the app's row, with the page's near-black button 4px in from the field's end.
interface NewTaskLineProps {
  demo: DemoTasks;
}

export function NewTaskLine({ demo }: NewTaskLineProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const name = demo.line();

  function handleStart() {
    demo.writeLine('');
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    demo.writeLine(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    demo.writeLine(null);
  }

  function handleBlur() {
    if (!name?.trim()) demo.writeLine(null);
  }

  // A press on the button leaves the cursor in the field, for the next task's name.
  function handleMouseDown(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    inputRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    demo.createFromLine();
  }

  if (name === null) {
    return (
      <button
        type="button"
        onClick={handleStart}
        className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
      >
        <Plus size={14} aria-hidden="true" />
        Add a task by name
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex h-9 items-center gap-2.5 rounded-md border border-border bg-card pr-[3px] pl-2.5">
      <Circle size={14} aria-hidden="true" className="shrink-0 text-passive" />
      <input
        ref={inputRef}
        autoFocus
        aria-label="New task's name"
        value={name}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        maxLength={TaskText.MAX_NAME}
        autoComplete="off"
        placeholder="What needs doing?"
        className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-control text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
      />
      <button type="submit" onMouseDown={handleMouseDown} className={PageButtons.PRIMARY_SM}>
        Create task
      </button>
    </form>
  );
}
