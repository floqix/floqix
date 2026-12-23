import { useState } from 'react';
import { DashboardHeader } from '@/pages/tasks-dashboard-review/components/DashboardHeader';
import { DemoBar } from '@/pages/tasks-dashboard-review/components/DemoBar';
import { DemoWindow } from '@/pages/tasks-dashboard-review/components/demo-window/DemoWindow';
import { DemoTasks } from '@/pages/tasks-dashboard-review/lib/demoTasks';
import { TaskSearch } from '@/pages/tasks-dashboard-review/lib/taskSearch';
import { QuickAdd } from './components/QuickAdd';
import { SheetRow } from './components/SheetRow';

// The sheet's columns: their headings and widths; Task, with its description under its
// name, takes what's left.
const COLUMNS = [
  { label: 'Task', width: '' },
  { label: 'Project', width: 'w-28' },
  { label: 'Status', width: 'w-32' },
  { label: 'Priority', width: 'w-28' },
  { label: '', width: 'w-16' },
];

// Option D's demo, a sheet you type into: the Tasks page is a sheet, a task to a row, every
// cell of which you change in place (SheetRow), as Airtable's grid and Notion's table do,
// so writing and changing tasks never leaves the page; and over it a line that makes a
// task (QuickAdd), reading its project and priority from what you type, as Todoist's
// Quick Add does. A new task goes at the top. A row's arrow opens the task's page, for a
// long description. The search keeps the rows its words find.
//
// Its look: the header across the page's top, as the Skills page's, then the quick add,
// 12px under it, and the sheet, from the page's left edge to its right, its headings in
// 12px medium grey on the sidebar's grey, with hairlines between its cells.
export function SheetDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [query, setQuery] = useState('');
  const found = TaskSearch.found(demo.tasks(), query);

  function handleStartOver() {
    setQuery('');
    demo.startOver();
  }

  const tasksPage = (
    <div className="relative flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-col gap-3 px-4 pt-6 pb-4">
        <DashboardHeader count={demo.tasks().length} query={query} onQueryChange={setQuery} onNewTask={() => demo.newTask()} />
        <div className="px-2">
          <QuickAdd onAdd={(fields) => demo.add(fields, true)} />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-6 pb-6 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            {COLUMNS.map((each, index) => (
              <col key={index} className={each.width} />
            ))}
          </colgroup>
          <thead className="sticky top-0 z-10">
            <tr className="h-8 bg-sidebar">
              {COLUMNS.map((each, index) => (
                <th key={index} className="border border-divider px-2.5 text-small font-medium text-muted-foreground">
                  {each.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {found.map((task) => (
              <SheetRow
                key={task.id}
                task={task}
                onChange={(changes) => demo.changeTask(task.id, changes)}
                onOpen={() => demo.selectTask(task.id)}
                onDelete={() => demo.deleteTasks([task.id])}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Tasks in the sidebar. Type a task into the line at the top, with #pantry or #web for a project and !high or p1 for a priority, then Enter. Click into any cell to change it; Tab goes to the next."
        onStartOver={handleStartOver}
      />
      <DemoWindow demo={demo} tasksPage={tasksPage} />
    </div>
  );
}
