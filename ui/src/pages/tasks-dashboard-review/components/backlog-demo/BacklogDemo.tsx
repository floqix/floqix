import { useState } from 'react';
import { Inbox, Lightning } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { ReorderItem, ReorderList } from '@/components/common/reorder-list/ReorderList';
import { ColumnArea } from '@/lib/columnArea';
import { DashboardHeader } from '@/pages/tasks-dashboard-review/components/DashboardHeader';
import { DemoBar } from '@/pages/tasks-dashboard-review/components/DemoBar';
import { DemoWindow } from '@/pages/tasks-dashboard-review/components/demo-window/DemoWindow';
import { NewTaskField } from '@/pages/tasks-dashboard-review/components/NewTaskField';
import { DemoTasks } from '@/pages/tasks-dashboard-review/lib/demoTasks';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { TaskSearch } from '@/pages/tasks-dashboard-review/lib/taskSearch';
import { BacklogRow } from './components/BacklogRow';

// Option C's demo, a backlog for Claude: the Tasks page ranks the tasks, as Jira's backlog
// ranks work items, from what matters most down, in two parts: Up next, the few at the
// top, which Claude would take on first, in order, once it works on tasks, as GitHub's
// agents queue the issues handed to them; and the backlog under it. Dragging a row ranks
// it within its part, and its arrow moves it up next or back to the backlog (BacklogRow).
// Done tasks fold away at the foot. The last row of the backlog adds tasks to it one after
// another (NewTaskField). The search keeps the rows its words find.
//
// Its look: the page's column, as the Skills page's: Up next in a white box with a card's
// hairline and 12px corners, its heading with a lightning in the caution amber; then the
// backlog's heading and rows; then Done's heading, folded. Each heading is 12px medium,
// with its count in light grey and what it's for in 11px light grey at its right.
export function BacklogDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [query, setQuery] = useState('');
  const [doneOpen, setDoneOpen] = useState(false);
  const found = TaskSearch.found(demo.tasks(), query);
  const upNext = found.filter((task) => task.upNext && task.status !== 'done');
  const backlog = found.filter((task) => !task.upNext && task.status !== 'done');
  const done = found.filter((task) => task.status === 'done');

  function handleStartOver() {
    setQuery('');
    setDoneOpen(false);
    demo.startOver();
  }

  // The rows of one part, which drag to rank within it; move says which way each row's
  // arrow moves it, or null for none.
  function rows(tasks: DemoTask[], move: 'up' | 'down' | null) {
    return (
      <ReorderList ids={tasks.map((task) => task.id)} nameOf={(id) => tasks.find((task) => task.id === id)?.name ?? 'The task'} onReorder={demo.reorder}>
        <div className="flex flex-col gap-0.5">
          {tasks.map((task) => (
            <ReorderItem key={task.id} id={task.id}>
              {({ reordering, reorderable, handle }) => (
                <BacklogRow
                  task={task}
                  reordering={reordering}
                  reorderable={reorderable}
                  dragHandle={handle}
                  move={move}
                  onMove={() => demo.changeTask(task.id, { upNext: move === 'up' })}
                  onOpen={() => demo.selectTask(task.id)}
                  onChange={(changes) => demo.changeTask(task.id, changes)}
                  onDelete={() => demo.deleteTasks([task.id])}
                />
              )}
            </ReorderItem>
          ))}
        </div>
      </ReorderList>
    );
  }

  const tasksPage = (
    <div ref={ColumnArea.ref} className="h-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="centre-column flex flex-col gap-5 px-4 pt-6 pb-8">
        <DashboardHeader count={demo.tasks().length} query={query} onQueryChange={setQuery} onNewTask={() => demo.newTask()} />
        <section aria-label="Up next" className="flex flex-col gap-1.5 rounded-[12px] border border-border bg-card p-2">
          <div className="flex items-center gap-2 px-1.5 pt-1 text-small font-medium text-foreground">
            <Lightning size={14} aria-hidden="true" className="shrink-0 text-caution" />
            Up next
            <span className="text-passive tabular-nums">{upNext.length}</span>
            <span className="ml-auto truncate text-caption font-normal text-passive">Claude takes these first, from the top, once it works on tasks.</span>
          </div>
          {upNext.length > 0 ? rows(upNext, 'down') : <p className="px-1.5 py-2 text-caption text-passive">Nothing up next. A task's ↑ in the backlog puts it here.</p>}
        </section>
        <section aria-label="Backlog" className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 px-2.5 text-small font-medium text-foreground">
            <Inbox size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
            Backlog
            <span className="text-passive tabular-nums">{backlog.length}</span>
            <span className="ml-auto truncate text-caption font-normal text-passive">Drag a task to rank it; its ↑ puts it up next.</span>
          </div>
          {rows(backlog, 'up')}
          <NewTaskField label="Add to the backlog" onCreate={(name) => demo.add({ name })} />
        </section>
        <section aria-label="Done" className="flex flex-col gap-1.5">
          <button
            type="button"
            aria-expanded={doneOpen}
            onClick={() => setDoneOpen(!doneOpen)}
            className="flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1 text-small font-medium text-muted-foreground outline-none hover:text-foreground"
          >
            <CollapseChevron open={doneOpen} animated />
            Done
            <span className="text-passive tabular-nums">{done.length}</span>
          </button>
          {doneOpen && rows(done, null)}
        </section>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Tasks in the sidebar. Drag a task's name to rank it; point at it for its ↑ or ↓ to move it between Up next and the backlog. Add to the backlog types tasks in one after another."
        onStartOver={handleStartOver}
      />
      <DemoWindow demo={demo} tasksPage={tasksPage} />
    </div>
  );
}
