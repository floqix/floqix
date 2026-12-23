import { useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { DashboardHeader } from '@/pages/tasks-dashboard-review/components/DashboardHeader';
import { DemoBar } from '@/pages/tasks-dashboard-review/components/DemoBar';
import { DemoWindow } from '@/pages/tasks-dashboard-review/components/demo-window/DemoWindow';
import { FieldMenu } from '@/pages/tasks-dashboard-review/components/FieldMenu';
import { DemoTasks } from '@/pages/tasks-dashboard-review/lib/demoTasks';
import { TaskFields } from '@/pages/tasks-dashboard-review/lib/taskFields';
import { TaskSearch } from '@/pages/tasks-dashboard-review/lib/taskSearch';
import { KeyboardTaskList } from './components/keyboard-task-list/KeyboardTaskList';

// What the list's rows are grouped and ordered by.
type Grouping = 'status' | 'project';
type Ordering = 'priority' | 'newest';

// Option B's demo, Linear's list: the Tasks page lists the tasks as dense rows, each a
// line with its priority, key, status, name, the start of its description, its project
// and its date, grouped by status or by project and ordered by priority or newest first,
// as Linear's display options set them; and the keyboard drives it (KeyboardTaskList).
// The search keeps the rows its words find.
//
// Its look: the header across the page's top, as the Skills page's, then the toolbar,
// its two menus 8px apart, and the list.
export function LinearListDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [query, setQuery] = useState('');
  const [grouping, setGrouping] = useState<Grouping>('status');
  const [ordering, setOrdering] = useState<Ordering>('priority');
  const found = TaskSearch.found(demo.tasks(), query);
  const ordered = ordering === 'priority' ? TaskFields.sorted(found, 'priority', true) : TaskFields.sorted(found, 'created', false);

  function handleStartOver() {
    setQuery('');
    setGrouping('status');
    setOrdering('priority');
    demo.startOver();
  }

  const tasksPage = (
    <div className="relative flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-4 pt-6 pb-3">
        <DashboardHeader count={demo.tasks().length} query={query} onQueryChange={setQuery} onNewTask={() => demo.newTask()} />
      </div>
      <div className="flex shrink-0 items-center gap-2 px-6 pb-3">
        <FieldMenu<Grouping>
          label="Group the rows"
          value={grouping}
          look="toolbar"
          options={[
            { value: 'status', label: 'Status' },
            { value: 'project', label: 'Project' },
          ]}
          onChange={setGrouping}
        >
          <span className="text-muted-foreground">Group by</span>
          {grouping === 'status' ? 'Status' : 'Project'}
          <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
        </FieldMenu>
        <FieldMenu<Ordering>
          label="Order the rows"
          value={ordering}
          look="toolbar"
          options={[
            { value: 'priority', label: 'Priority' },
            { value: 'newest', label: 'Newest first' },
          ]}
          onChange={setOrdering}
        >
          <span className="text-muted-foreground">Order by</span>
          {ordering === 'priority' ? 'Priority' : 'Newest first'}
          <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
        </FieldMenu>
      </div>
      <KeyboardTaskList tasks={ordered} grouping={grouping} onOpen={demo.selectTask} onNewTask={demo.newTask} />
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Tasks in the sidebar, then use the keys under the list: ↓ ↑ or J K to move, Space to peek beside the list, Enter to open, X to select. A group's + makes a task in it."
        onStartOver={handleStartOver}
      />
      <DemoWindow demo={demo} tasksPage={tasksPage} />
    </div>
  );
}
