import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Folder, FolderOff } from '@mynaui/icons-react';
import { StatusIcon } from '@/pages/tasks-dashboard-review/components/StatusIcon';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';
import { GroupHeading } from './components/GroupHeading';
import { ListRow } from './components/ListRow';
import { PeekPanel } from './components/PeekPanel';

// The keys the list answers, as the hint under it says them.
const KEYS = [
  ['↑', '↓', 'J', 'K'],
  ['Enter'],
  ['Space'],
  ['X'],
];
const KEY_WORDS = ['move', 'open', 'peek', 'select'];

// Option B's list, which the keyboard drives, as Linear's does: the tasks (tasks), in
// their order, under a heading for each group (GroupHeading), by status, in progress
// first, or by project (grouping), each folding away. The keyboard is on one row at a
// time, the first as the list opens, with the focus in the list: ↑ and ↓, or J and K,
// move it, as pointing at a row does; Enter opens its task (onOpen); Space peeks at it
// beside the list (PeekPanel), following it as it moves; X selects it; and Escape closes
// the peek and clears the selection. A group's + makes a task in it (onNewTask).
//
// Its look: the rows 2px apart, the groups 12px apart, from the page's left edge to its
// right, scrolling on their own, and under them the keys, in 11px light grey, each in the
// app's key hint.
interface KeyboardTaskListProps {
  tasks: DemoTask[];
  grouping: 'status' | 'project';
  onOpen: (id: number) => void;
  onNewTask: (fields: Partial<Omit<DemoTask, 'id'>>) => void;
}

export function KeyboardTaskList({ tasks, grouping, onOpen, onNewTask }: KeyboardTaskListProps) {
  const [folded, setFolded] = useState<string[]>([]);
  // The row the keyboard is on, by its task's number, or null for the first row shown.
  const [pickedId, setFocusedId] = useState<number | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [peeking, setPeeking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // The groups, each with its heading's icon and name, its tasks, and what a task made in
  // it starts with.
  const groups: { key: string; label: string; icon: ReactNode; tasks: DemoTask[]; fields: Partial<Omit<DemoTask, 'id'>> }[] =
    grouping === 'status'
      ? (['doing', 'todo', 'done'] as const).map((status) => ({
          key: status,
          label: TaskFields.statusLabel(status),
          icon: <StatusIcon status={status} />,
          tasks: tasks.filter((task) => task.status === status),
          fields: { status },
        }))
      : [...SampleTasks.PROJECTS.map((project) => project.id), null].map((projectId) => {
          const Icon = projectId === null ? FolderOff : Folder;
          return {
            key: String(projectId),
            label: SampleTasks.projectName(projectId),
            icon: <Icon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />,
            tasks: tasks.filter((task) => task.projectId === projectId),
            fields: { projectId },
          };
        });
  // The rows the keyboard moves through, as they show.
  const showing = groups.flatMap((group) => (folded.includes(group.key) ? [] : group.tasks));
  const focusedId = pickedId ?? showing[0]?.id ?? null;
  const peekTask = peeking ? tasks.find((task) => task.id === focusedId) : undefined;

  // The list takes the keyboard as it opens, as Linear's does.
  useEffect(() => {
    listRef.current?.focus({ preventScroll: true });
  }, []);

  // The row the keyboard moves to stays in view.
  useEffect(() => {
    listRef.current?.querySelector(`[data-task-id="${focusedId}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [focusedId]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = showing.findIndex((task) => task.id === focusedId);
    const key = event.key.toLowerCase();
    if (key === 'arrowdown' || key === 'j') {
      event.preventDefault();
      setFocusedId(showing[Math.min(index + 1, showing.length - 1)]?.id ?? null);
    } else if (key === 'arrowup' || key === 'k') {
      event.preventDefault();
      setFocusedId(showing[Math.max(index - 1, 0)]?.id ?? null);
    } else if (key === 'enter' && focusedId !== null) {
      event.preventDefault();
      onOpen(focusedId);
    } else if (key === ' ' && focusedId !== null) {
      event.preventDefault();
      setPeeking(!peeking);
    } else if (key === 'x' && focusedId !== null) {
      event.preventDefault();
      setSelected(selected.includes(focusedId) ? selected.filter((id) => id !== focusedId) : [...selected, focusedId]);
    } else if (key === 'escape') {
      setPeeking(false);
      setSelected([]);
    }
  }

  function handleToggle(key: string) {
    setFolded(folded.includes(key) ? folded.filter((each) => each !== key) : [...folded, key]);
  }

  return (
    <div className="relative flex min-h-0 flex-1">
      <div
        ref={listRef}
        tabIndex={0}
        role="listbox"
        aria-label="Tasks"
        aria-multiselectable
        onKeyDown={handleKeyDown}
        className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        {groups.map((group) => (
          <section key={group.key} aria-label={group.label} className="flex flex-col gap-0.5">
            <GroupHeading
              icon={group.icon}
              label={group.label}
              count={group.tasks.length}
              folded={folded.includes(group.key)}
              onToggle={() => handleToggle(group.key)}
              onNewTask={() => onNewTask(group.fields)}
            />
            {!folded.includes(group.key) &&
              group.tasks.map((task) => (
                <ListRow
                  key={task.id}
                  task={task}
                  focused={task.id === focusedId}
                  selected={selected.includes(task.id)}
                  onPoint={() => setFocusedId(task.id)}
                  onOpen={() => onOpen(task.id)}
                />
              ))}
          </section>
        ))}
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 px-2 text-caption text-passive">
          {KEYS.map((keys, index) => (
            <span key={KEY_WORDS[index]} className="flex items-center gap-1">
              {keys.map((each) => (
                <kbd key={each} className="rounded-full bg-key-hint px-1.5 font-sans text-caption text-muted-foreground">
                  {each}
                </kbd>
              ))}
              {KEY_WORDS[index]}
            </span>
          ))}
        </p>
      </div>
      {peekTask && <PeekPanel task={peekTask} onOpen={() => onOpen(peekTask.id)} onClose={() => setPeeking(false)} />}
    </div>
  );
}
