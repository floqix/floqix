import { Fragment, useState, type ReactNode } from 'react';
import { ChevronDown, Folder, FolderOff } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { DashboardHeader } from '@/pages/tasks-dashboard-review/components/DashboardHeader';
import { DemoBar } from '@/pages/tasks-dashboard-review/components/DemoBar';
import { DemoWindow } from '@/pages/tasks-dashboard-review/components/demo-window/DemoWindow';
import { FieldMenu } from '@/pages/tasks-dashboard-review/components/FieldMenu';
import { StatusIcon } from '@/pages/tasks-dashboard-review/components/StatusIcon';
import { DemoTasks } from '@/pages/tasks-dashboard-review/lib/demoTasks';
import type { DemoTask } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoTask';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { TaskFields, type SortColumn } from '@/pages/tasks-dashboard-review/lib/taskFields';
import { TaskSearch } from '@/pages/tasks-dashboard-review/lib/taskSearch';
import { BulkBar } from './components/BulkBar';
import { CreateRow } from './components/CreateRow';
import { SortHeader } from './components/SortHeader';
import { TableRow } from './components/TableRow';

// What the table's rows are grouped by: nothing, their status or their project.
type Grouping = 'none' | 'status' | 'project';

// The table's columns after the checkbox, each with its heading and its width; the
// task's name takes what's left.
const COLUMNS: { column: SortColumn; label: string; width: string }[] = [
  { column: 'key', label: 'Key', width: 'w-14' },
  { column: 'name', label: 'Task', width: '' },
  { column: 'project', label: 'Project', width: 'w-24' },
  { column: 'status', label: 'Status', width: 'w-28' },
  { column: 'priority', label: 'Priority', width: 'w-24' },
  { column: 'created', label: 'Created', width: 'w-16' },
];

// Option A's demo, Jira's list: the Tasks page is a table, a task to a row and a field to
// a column, as Jira's list view and GitHub Projects' table lay out work items: its key,
// its name, which opens it, its project, its status and its priority, each changed in its
// cell, and the day it was made (TableRow). A click on a column's heading sorts by it
// (SortHeader); Group by puts the rows under their status or project. Checking rows
// brings up a bar that changes or deletes them all at once (BulkBar), and the last row
// makes tasks one after another (CreateRow). The search keeps the rows its words find.
//
// Its look: the header across the page's top, as the Skills page's, then the toolbar and
// the table, from the page's left edge to its right, its headings staying put as it
// scrolls. A group's heading is a row of 12px medium grey, with its count in light grey.
export function JiraTableDemo() {
  const demo = DemoTasks.useDemoTasks();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ column: SortColumn; ascending: boolean } | null>(null);
  const [grouping, setGrouping] = useState<Grouping>('none');
  const [selected, setSelected] = useState<number[]>([]);
  const found = TaskSearch.found(demo.tasks(), query);
  const shown = sort ? TaskFields.sorted(found, sort.column, sort.ascending) : found;

  function handleStartOver() {
    setQuery('');
    setSort(null);
    setGrouping('none');
    setSelected([]);
    demo.startOver();
  }

  function handleSort(column: SortColumn) {
    setSort(sort?.column === column ? { column, ascending: !sort.ascending } : { column, ascending: true });
  }

  function handleSelect(id: number, on: boolean) {
    setSelected(on ? [...selected, id] : selected.filter((each) => each !== id));
  }

  function handleSelectAll(checked: boolean | 'indeterminate') {
    setSelected(checked === true ? shown.map((task) => task.id) : []);
  }

  function handleBulkDelete() {
    demo.deleteTasks(selected);
    setSelected([]);
  }

  // The rows under each group's heading, or all of them under none.
  function groups(): { key: string; heading?: { label: string; icon: ReactNode }; tasks: DemoTask[] }[] {
    if (grouping === 'status') {
      return TaskFields.STATUSES.map((each) => ({
        key: each.value,
        heading: { label: each.label, icon: <StatusIcon status={each.value} /> },
        tasks: shown.filter((task) => task.status === each.value),
      }));
    }
    if (grouping === 'project') {
      return [...SampleTasks.PROJECTS.map((project) => project.id), null].map((projectId) => {
        const Icon = projectId === null ? FolderOff : Folder;
        return {
          key: String(projectId),
          heading: { label: SampleTasks.projectName(projectId), icon: <Icon size={14} aria-hidden="true" className="shrink-0" /> },
          tasks: shown.filter((task) => task.projectId === projectId),
        };
      });
    }
    return [{ key: 'all', tasks: shown }];
  }

  const allChecked = shown.length > 0 && shown.every((task) => selected.includes(task.id));
  const someChecked = !allChecked && shown.some((task) => selected.includes(task.id));

  const tasksPage = (
    <div className="relative flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-4 pt-6 pb-3">
        <DashboardHeader count={demo.tasks().length} query={query} onQueryChange={setQuery} onNewTask={() => demo.newTask()} />
      </div>
      <div className="flex shrink-0 items-center gap-2 px-6 pb-2">
        <FieldMenu<Grouping>
          label="Group the rows"
          value={grouping}
          look="toolbar"
          options={[
            { value: 'none', label: 'No grouping' },
            { value: 'status', label: 'Status' },
            { value: 'project', label: 'Project' },
          ]}
          onChange={setGrouping}
        >
          <span className="text-muted-foreground">Group by</span>
          {grouping === 'none' ? 'None' : grouping === 'status' ? 'Status' : 'Project'}
          <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
        </FieldMenu>
        <span className="ml-auto text-caption text-passive">Click a project, status or priority to change it.</span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-6 pb-20 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-9" />
            {COLUMNS.map((each) => (
              <col key={each.column} className={each.width} />
            ))}
          </colgroup>
          <thead className="sticky top-0 z-10 bg-background">
            <tr className="h-9 border-b border-border">
              <th className="pl-2 font-normal">
                <span className="flex">
                  <Checkbox checked={allChecked ? true : someChecked ? 'indeterminate' : false} onCheckedChange={handleSelectAll} aria-label="Select every task shown" />
                </span>
              </th>
              {COLUMNS.map((each) => (
                <SortHeader
                  key={each.column}
                  label={each.label}
                  sorted={sort?.column === each.column}
                  ascending={sort?.ascending ?? true}
                  onSort={() => handleSort(each.column)}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {groups().map((group) => (
              <Fragment key={group.key}>
                {group.heading && (
                  <tr>
                    <td colSpan={COLUMNS.length + 1} className="pt-4 pb-1">
                      <span className="flex items-center gap-2 px-1.5 text-small font-medium text-muted-foreground">
                        {group.heading.icon}
                        {group.heading.label}
                        <span className="text-passive tabular-nums">{group.tasks.length}</span>
                      </span>
                    </td>
                  </tr>
                )}
                {group.tasks.map((task) => (
                  <TableRow
                    key={task.id}
                    task={task}
                    selected={selected.includes(task.id)}
                    onSelect={(on) => handleSelect(task.id, on)}
                    onOpen={() => demo.selectTask(task.id)}
                    onChange={(changes) => demo.changeTask(task.id, changes)}
                  />
                ))}
              </Fragment>
            ))}
            <CreateRow columns={COLUMNS.length + 1} onCreate={(name) => demo.add({ name })} />
          </tbody>
        </table>
      </div>
      {selected.length > 0 && (
        <BulkBar
          count={selected.length}
          onChange={(changes) => demo.changeTasks(selected, changes)}
          onDelete={handleBulkDelete}
          onClear={() => setSelected([])}
        />
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click Tasks in the sidebar. Click a column's heading to sort, a status, priority or project to change it, or a task's name to open it. Check a few rows for the bar that changes them all; Create task adds rows one after another."
        onStartOver={handleStartOver}
      />
      <DemoWindow demo={demo} tasksPage={tasksPage} />
    </div>
  );
}
