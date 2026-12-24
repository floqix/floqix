import { ChevronDown, Play } from '@mynaui/icons-react';
import type { Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';
import { DemoStatusMenu } from './DemoStatusMenu';

// What the Status cell of a task with no status (task) holds in option B, in place of No
// status: Start, which sets the task to To do, so Claude starts on it (onStart), and at its
// end a chevron that opens the menu of every status (onStatusChange).
//
// Its look: one 24px light grey button in two parts, with a hairline between: 12px text after
// a play icon, in line with the other rows' status icons, and a 20px part with the chevron.
interface StartButtonProps {
  task: Task;
  onStart: () => void;
  onStatusChange: (status: Task['status']) => void;
}

export function StartButton({ task, onStart, onStatusChange }: StartButtonProps) {
  const displayId = TaskFields.displayId(task);

  function handleStart() {
    onStart();
  }

  return (
    <span className="flex h-6 w-fit items-center rounded-md bg-secondary">
      <button
        type="button"
        aria-label={`Start ${displayId}`}
        title="Sets it to To do, and Claude starts on it in a new session"
        onClick={handleStart}
        className="flex h-6 cursor-pointer items-center gap-1.5 rounded-l-md pr-2 pl-1.5 text-small text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active"
      >
        <Play size={16} aria-hidden="true" className="-mx-px shrink-0" />
        Start
      </button>
      <span aria-hidden="true" className="h-3.5 w-px bg-border" />
      <DemoStatusMenu label={`Status of ${displayId}: No status`} status={task.status} claude="starts" look="startEnd" onChange={onStatusChange}>
        <ChevronDown size={12} aria-hidden="true" />
      </DemoStatusMenu>
    </span>
  );
}
