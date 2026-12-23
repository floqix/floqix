import { useState } from 'react';
import { Clipboard, Folder, FolderOff, Plus } from '@mynaui/icons-react';
import { ColumnArea } from '@/lib/columnArea';
import { DashboardHeader } from '@/pages/tasks-dashboard-review/components/DashboardHeader';
import { DemoBar } from '@/pages/tasks-dashboard-review/components/DemoBar';
import { DemoWindow } from '@/pages/tasks-dashboard-review/components/demo-window/DemoWindow';
import { DemoTasks } from '@/pages/tasks-dashboard-review/lib/demoTasks';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskSearch } from '@/pages/tasks-dashboard-review/lib/taskSearch';
import { CountTile } from './components/CountTile';
import { TaskCard } from './components/TaskCard';

// Option C's demo, an overview: the Tasks page opens with a row of tiles (CountTile), All
// tasks, then each project and No project, each with how many tasks it holds, as Apple
// Reminders' smart lists open its sidebar, and under them the tasks as cards (TaskCard),
// as Notion's gallery shows its pages. A click on a tile shows only its tasks, and the
// first card, New task, makes a task in the tile's project, or in none under All tasks.
// The search keeps the cards its words find.
//
// Its look: the page's column, as the Skills page's: the tiles in a row of four, 12px
// apart, 24px under the header, and the cards 20px under them, as many to a row as fit
// at 180px or more, 12px apart. New task is a card with a dashed hairline edge, its + and
// words in grey that turn near-black while you point at it.
export function OverviewDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [query, setQuery] = useState('');
  // The tile picked: all the tasks, or a project's, by its number, or null for none.
  const [shown, setShown] = useState<'all' | number | null>('all');
  const tasks = demo.tasks();
  const found = TaskSearch.found(tasks, query).filter((task) => shown === 'all' || task.projectId === shown);

  function handleStartOver() {
    setQuery('');
    setShown('all');
    demo.startOver();
  }

  function handleNewTask() {
    demo.newTask(shown === 'all' ? null : shown);
  }

  const tasksPage = (
    <div ref={ColumnArea.ref} className="h-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="centre-column flex flex-col gap-6 px-4 pt-6 pb-8">
        <DashboardHeader count={tasks.length} query={query} onQueryChange={setQuery} onNewTask={() => demo.newTask(null)} />
        <div className="flex flex-col gap-5 px-2">
          <div className="grid grid-cols-4 gap-3">
            <CountTile label="All tasks" count={tasks.length} Icon={Clipboard} selected={shown === 'all'} onSelect={() => setShown('all')} />
            {SampleTasks.GROUPS.map((groupId) => (
              <CountTile
                key={groupId ?? 'none'}
                label={SampleTasks.groupName(groupId)}
                count={tasks.filter((task) => task.projectId === groupId).length}
                Icon={groupId === null ? FolderOff : Folder}
                selected={shown === groupId}
                onSelect={() => setShown(groupId)}
              />
            ))}
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
            <button
              type="button"
              onClick={handleNewTask}
              className="flex min-h-[116px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-border text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
            >
              <Plus size={16} aria-hidden="true" />
              New task
            </button>
            {found.map((task) => (
              <TaskCard key={task.id} task={task} onOpen={() => demo.selectTask(task.id)} onDelete={() => demo.deleteTask(task.id)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Tasks in the sidebar for the overview, then a tile to see only its tasks, or a card to open its task. New task makes one in the tile's project."
        onStartOver={handleStartOver}
      />
      <DemoWindow demo={demo} tasksPage={tasksPage} />
    </div>
  );
}
