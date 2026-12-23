import { useState } from 'react';
import { Folder, FolderOff, Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { ColumnArea } from '@/lib/columnArea';
import { DashboardHeader } from '@/pages/tasks-dashboard-review/components/DashboardHeader';
import { DemoBar } from '@/pages/tasks-dashboard-review/components/DemoBar';
import { DemoWindow } from '@/pages/tasks-dashboard-review/components/demo-window/DemoWindow';
import { DemoTasks } from '@/pages/tasks-dashboard-review/lib/demoTasks';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskSearch } from '@/pages/tasks-dashboard-review/lib/taskSearch';
import { TaskListRow } from './components/TaskListRow';

// Option A's demo, a list grouped by project: the Tasks page lists every task under its
// project, each project in the sidebar's order and then No project, as Linear's list can
// group issues by project. Each group's heading has its folder, its name, how many tasks
// it holds and a + that makes a task in it; each task is a row with its name and the
// start of its description (TaskListRow), which opens the task's page. The search keeps
// the tasks its words find, and the groups that hold any.
//
// Its look: the page's column, as the Skills page's, 24px between the header and the
// list and 20px between groups. A group's heading is a 24px row of 12px medium grey,
// its folder at 14px and its count in light grey, with a hairline under it.
export function ListDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [query, setQuery] = useState('');
  const found = TaskSearch.found(demo.tasks(), query);

  function handleStartOver() {
    setQuery('');
    demo.startOver();
  }

  const tasksPage = (
    <div ref={ColumnArea.ref} className="h-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="centre-column flex flex-col gap-6 px-4 pt-6 pb-8">
        <DashboardHeader count={demo.tasks().length} query={query} onQueryChange={setQuery} onNewTask={() => demo.newTask(null)} />
        <div className="flex flex-col gap-5">
          {SampleTasks.GROUPS.map((groupId) => {
            const tasks = found.filter((task) => task.projectId === groupId);
            if (tasks.length === 0 && query.trim()) return null;
            const name = SampleTasks.groupName(groupId);
            const Icon = groupId === null ? FolderOff : Folder;
            return (
              <section key={groupId ?? 'none'} aria-label={name} className="flex flex-col">
                <div className="flex h-7 items-center gap-2 border-b border-divider pr-0.5 pl-2 text-small font-medium text-muted-foreground">
                  <Icon size={14} aria-hidden="true" className="shrink-0" />
                  <span className="truncate">{name}</span>
                  <span className="text-passive tabular-nums">{tasks.length}</span>
                  <span className="ml-auto flex">
                    <IconButton label={`New task in ${name}`} tooltip="New task" onClick={() => demo.newTask(groupId)}>
                      <Plus size={14} aria-hidden="true" />
                    </IconButton>
                  </span>
                </div>
                <div className="flex flex-col pt-1">
                  {tasks.map((task) => (
                    <TaskListRow key={task.id} task={task} onOpen={() => demo.selectTask(task.id)} onDelete={() => demo.deleteTask(task.id)} />
                  ))}
                  {tasks.length === 0 && <p className="px-2 py-2.5 text-caption text-passive">No tasks.</p>}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Tasks in the sidebar for the Tasks page, then a task to open it, and Tasks at its top left to come back. A group's + makes a task in that project; point at a task for its trash."
        onStartOver={handleStartOver}
      />
      <DemoWindow demo={demo} tasksPage={tasksPage} />
    </div>
  );
}
