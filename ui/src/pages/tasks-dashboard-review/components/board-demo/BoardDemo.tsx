import { useState, type DragEvent } from 'react';
import { Folder, FolderOff, Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { DashboardHeader } from '@/pages/tasks-dashboard-review/components/DashboardHeader';
import { DemoBar } from '@/pages/tasks-dashboard-review/components/DemoBar';
import { DemoWindow } from '@/pages/tasks-dashboard-review/components/demo-window/DemoWindow';
import { DemoTasks } from '@/pages/tasks-dashboard-review/lib/demoTasks';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskSearch } from '@/pages/tasks-dashboard-review/lib/taskSearch';
import { BoardCard } from './components/BoardCard';

// Option B's demo, a board: the Tasks page has a column for each project, in the
// sidebar's order, and one for No project, each a card for each of its tasks
// (BoardCard), as Trello's lists, Linear's board grouped by project and GitHub Projects'
// board lay out cards. A column's heading has its folder, its name, how many tasks it
// holds and a + that makes a task in it. Dragging a card into another column moves the
// task to that project, as moving a card does on those boards. The search keeps the
// cards its words find. Once Claude works on tasks, the same board could have a column
// for where each stands instead, as Vibe Kanban's and Cline's boards have.
//
// Its look: the header across the page's top, as the Skills page's, then the columns,
// 224px wide and 12px apart, from the page's left edge, scrolling sideways when they
// don't fit; each a rounded lane in the sidebar's grey, 8px in, its cards 8px apart. A
// column a card is dragged over turns the faint blue of a drop.
export function BoardDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [query, setQuery] = useState('');
  // The column a card is dragged over, by its project, or "none" for No project.
  const [dropOn, setDropOn] = useState<string | null>(null);
  const found = TaskSearch.found(demo.tasks(), query);

  function handleStartOver() {
    setQuery('');
    demo.startOver();
  }

  function handleDragOver(event: DragEvent<HTMLElement>, key: string) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    setDropOn(key);
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    setDropOn(null);
  }

  function handleDrop(event: DragEvent<HTMLElement>, groupId: number | null) {
    event.preventDefault();
    setDropOn(null);
    const id = Number(event.dataTransfer.getData('text/plain'));
    if (demo.tasks().some((task) => task.id === id)) demo.changeTask(id, { projectId: groupId });
  }

  const tasksPage = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-4 pt-6 pb-5">
        <DashboardHeader count={demo.tasks().length} query={query} onQueryChange={setQuery} onNewTask={() => demo.newTask(null)} />
      </div>
      <div className="flex min-h-0 flex-1 items-start gap-3 overflow-auto px-6 pb-6 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {SampleTasks.GROUPS.map((groupId) => {
          const key = groupId === null ? 'none' : String(groupId);
          const tasks = found.filter((task) => task.projectId === groupId);
          const name = SampleTasks.groupName(groupId);
          const Icon = groupId === null ? FolderOff : Folder;
          return (
            <section
              key={key}
              aria-label={name}
              onDragOver={(event) => handleDragOver(event, key)}
              onDragLeave={handleDragLeave}
              onDrop={(event) => handleDrop(event, groupId)}
              className={`flex w-[224px] shrink-0 flex-col gap-2 rounded-[12px] p-2 ${dropOn === key ? 'bg-drop-target' : 'bg-sidebar'}`}
            >
              <div className="flex h-7 items-center gap-2 pr-0.5 pl-1.5 text-small font-medium text-muted-foreground">
                <Icon size={14} aria-hidden="true" className="shrink-0" />
                <span className="truncate">{name}</span>
                <span className="text-passive tabular-nums">{tasks.length}</span>
                <span className="ml-auto flex">
                  <IconButton label={`New task in ${name}`} tooltip="New task" onClick={() => demo.newTask(groupId)}>
                    <Plus size={14} aria-hidden="true" />
                  </IconButton>
                </span>
              </div>
              {tasks.map((task) => (
                <BoardCard key={task.id} task={task} onOpen={() => demo.selectTask(task.id)} onDelete={() => demo.deleteTask(task.id)} />
              ))}
              {tasks.length === 0 && <p className="px-1.5 pb-2 text-caption text-passive">No tasks. Drag one here.</p>}
            </section>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Tasks in the sidebar for the board, then a card to open its task. Drag a card into another column to move it to that project; a column's + makes a task there."
        onStartOver={handleStartOver}
      />
      <DemoWindow demo={demo} tasksPage={tasksPage} />
    </div>
  );
}
