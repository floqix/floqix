import { useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { Folder, Plus } from '@mynaui/icons-react';
import { PriorityIcon } from '@/pages/tasks-dashboard-review/components/PriorityIcon';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { QuickAddText } from '@/pages/tasks-dashboard-review/lib/quickAddText';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';

// The longest line it takes, in characters.
const MAX_LINE = 160;

// Option D's quick add, at the top of the sheet, as Todoist's Quick Add: one line that
// makes a task, its project written as #pantry and its priority as !high or p2, each
// showing as a chip at the line's end as it's read (QuickAddText). Enter adds the task
// (onAdd) and empties the line for the next.
//
// Its look: a white bar 44px tall with a card's hairline, 10px corners and a 1px line of
// shadow, its edge the grey of keyboard focus while you type; a + in grey, the line in
// 13px near-black with its example in light grey, the chips in 11px on the grey of a quiet
// fill, and Enter in the app's key hint.
interface QuickAddProps {
  onAdd: (fields: Partial<Omit<DemoTask, 'id'>>) => void;
}

export function QuickAdd({ onAdd }: QuickAddProps) {
  const [line, setLine] = useState('');
  const read = QuickAddText.read(line);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setLine(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || !read.name) return;
    event.preventDefault();
    onAdd({ name: read.name, projectId: read.projectId ?? null, priority: read.priority ?? 'none' });
    setLine('');
  }

  return (
    <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-border bg-card px-3 shadow-elevation-sm focus-within:border-ring">
      <Plus size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <input
        aria-label="Add a task"
        value={line}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        maxLength={MAX_LINE}
        autoComplete="off"
        spellCheck={false}
        placeholder="Add a task, such as: Round amounts to ⅓ cup #pantry !high"
        className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-control text-foreground outline-none placeholder:text-passive"
      />
      {read.projectId !== undefined && (
        <span className="flex h-6 shrink-0 items-center gap-1 rounded-full bg-secondary px-2 text-caption text-foreground">
          <Folder size={12} aria-hidden="true" />
          {SampleTasks.projectName(read.projectId)}
        </span>
      )}
      {read.priority !== undefined && (
        <span className="flex h-6 shrink-0 items-center gap-1 rounded-full bg-secondary px-2 text-caption text-foreground">
          <PriorityIcon priority={read.priority} />
          {TaskFields.priorityLabel(read.priority)}
        </span>
      )}
      <kbd className="shrink-0 rounded-full bg-key-hint px-1.5 font-sans text-caption text-muted-foreground">Enter</kbd>
    </div>
  );
}
