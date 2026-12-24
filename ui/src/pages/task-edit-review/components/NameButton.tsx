import type { Task } from '@/lib/bridge';

// A task's name in its row, as the Tasks page has it now: a button as wide as its letters,
// which opens the task (onOpen) and is underlined only while you point right at it.
interface NameButtonProps {
  task: Task;
  onOpen: () => void;
}

export function NameButton({ task, onOpen }: NameButtonProps) {
  function handleOpen() {
    onOpen();
  }

  return (
    <button
      type="button"
      onClick={handleOpen}
      className="block max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
    >
      {task.name.trim() || 'New task'}
    </button>
  );
}
