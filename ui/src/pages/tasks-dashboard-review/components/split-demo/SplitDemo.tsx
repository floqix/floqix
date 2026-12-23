import { useState } from 'react';
import { TaskPage } from '@/components/task-page/TaskPage';
import { DashboardHeader } from '@/pages/tasks-dashboard-review/components/DashboardHeader';
import { DemoBar } from '@/pages/tasks-dashboard-review/components/DemoBar';
import { DemoWindow } from '@/pages/tasks-dashboard-review/components/demo-window/DemoWindow';
import { DemoTasks } from '@/pages/tasks-dashboard-review/lib/demoTasks';
import { PanelCentre } from '@/pages/tasks-dashboard-review/lib/panelCentre';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskSearch } from '@/pages/tasks-dashboard-review/lib/taskSearch';
import { SplitRow } from './components/SplitRow';

// Option D's demo, a list with the task beside it: the Tasks page has every task in a
// list at its left (SplitRow), and beside it the one open, its own page (TaskPage), where
// you change it as you type, as Linear's inbox and triage show the issue picked beside
// their list, and as the app's Skills page shows a skill's details beside its list. A
// task opens there from the list, from its row in the sidebar, or as New task makes it,
// so a task always opens on the Tasks page; the page opens on the first task. The search
// keeps the rows its words find.
//
// Its look: the header across the page's top, as the Skills page's, then the list, 260px
// wide, with a hairline at its right, and the task's page in the rest, its column in the
// middle of it.
export function SplitDemo() {
  const demo = DemoTasks.useDemoTasks(true);
  const [query, setQuery] = useState('');
  const found = TaskSearch.found(demo.tasks(), query);
  const openTask = demo.openTask();

  function handleStartOver() {
    setQuery('');
    demo.startOver();
  }

  const tasksPage = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-divider px-4 pt-6 pb-4">
        <DashboardHeader count={demo.tasks().length} query={query} onQueryChange={setQuery} onNewTask={() => demo.newTask(null)} />
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="flex w-[260px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-divider p-2 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          {found.map((task) => (
            <SplitRow
              key={task.id}
              task={task}
              selected={task.id === openTask?.id}
              onOpen={() => demo.selectTask(task.id)}
              onDelete={() => demo.deleteTask(task.id)}
            />
          ))}
          {found.length === 0 && <p className="px-2 py-2 text-caption text-passive">No tasks.</p>}
        </div>
        <div ref={PanelCentre.ref} className="relative min-w-0 flex-1">
          {openTask ? (
            <TaskPage key={openTask.id} task={openTask} projects={SampleTasks.PROJECTS} onChange={(changes) => demo.changeTask(openTask.id, changes)} />
          ) : (
            <p className="px-8 pt-10 text-control text-muted-foreground">Pick a task on the left, or make one with New task.</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Tasks in the sidebar: the page opens with the first task beside the list. Click another to open it there, and change it as you type; a task's row in the sidebar opens it here too."
        onStartOver={handleStartOver}
      />
      <DemoWindow demo={demo} tasksPage={tasksPage} />
    </div>
  );
}
