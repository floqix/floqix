import { Fragment, useState, type ReactNode } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { GroupHeadingRow } from '@/components/tasks-page/components/GroupHeadingRow';
import { SelectionBar } from '@/components/tasks-page/components/SelectionBar';
import { SortButton } from '@/components/tasks-page/components/SortButton';
import { TaskRow } from '@/components/tasks-page/components/TaskRow';
import { TaskRows, type Grouping, type SortColumn, type TaskSort } from '@/components/tasks-page/lib/taskRows';
import { ColumnArea } from '@/lib/columnArea';
import type { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { SampleTasks } from '@/pages/create-task-review/lib/sampleTasks';
import { CreatedGlow } from './components/CreatedGlow';
import { DemoTasksHeader } from './components/DemoTasksHeader';

// The table's columns after the checkbox, as TasksPage has them.
const COLUMNS: { column: SortColumn; label: string; head: string }[] = [
  { column: 'key', label: 'ID', head: 'w-14 overflow-hidden @max-2xl:invisible @max-2xl:w-0' },
  { column: 'name', label: 'Task', head: '' },
  { column: 'project', label: 'Project', head: 'w-24' },
  { column: 'status', label: 'Status', head: 'w-28 @max-xl:w-14' },
  { column: 'priority', label: 'Priority', head: 'w-24 @max-xl:w-14' },
  { column: 'created', label: 'Created', head: 'w-16 overflow-hidden @max-2xl:invisible @max-2xl:w-0' },
];

// What Group by offers.
const GROUPINGS: { value: Grouping; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'status', label: 'Status' },
  { value: 'project', label: 'Project' },
];

// The app's Tasks page (see TasksPage) as a demo has it, drawn from the app's own parts,
// which sort, group, search, select and change the demo's tasks (demo) as they do there.
// What differs is how a task is made: New task, at its top right (onNewTask), left out
// where an option has no use for it, and what ends the table (children), such as the line
// or the form that adds one. The task just made lights up in its row (CreatedGlow), and
// screen readers hear its ID.
interface DemoTasksPageProps {
  demo: DemoTasks;
  onNewTask?: () => void;
  children?: ReactNode;
}

export function DemoTasksPage({ demo, onNewTask, children }: DemoTasksPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TaskSort | null>(null);
  const [grouping, setGrouping] = useState<Grouping>('none');
  const [selected, setSelected] = useState<number[]>([]);
  const found = TaskRows.found(demo.tasks(), query);
  const shown = sort ? TaskRows.sorted(found, sort, SampleTasks.PROJECTS) : found;
  const selectedShown = shown.filter((task) => selected.includes(task.id)).map((task) => task.id);
  const allSelected = shown.length > 0 && selectedShown.length === shown.length;
  const createdId = demo.createdId();

  function handleSort(column: SortColumn) {
    setSort(sort?.column === column ? { column, ascending: !sort.ascending } : { column, ascending: true });
  }

  function handleSelect(id: number, on: boolean) {
    setSelected(on ? [...selected, id] : selected.filter((each) => each !== id));
  }

  function handleSelectAll(checked: boolean | 'indeterminate') {
    setSelected(checked === true ? shown.map((task) => task.id) : []);
  }

  function handleDeleteSelected() {
    demo.deleteTasks(selectedShown);
    setSelected([]);
  }

  return (
    <div ref={ColumnArea.ref} className="relative flex min-h-0 flex-1 flex-col">
      <div className="centre-column shrink-0 px-4 pt-6 pb-3">
        <DemoTasksHeader count={demo.tasks().length} query={query} onQueryChange={setQuery} onNewTask={onNewTask} />
      </div>
      <div className="centre-column flex shrink-0 items-center gap-2 px-6 pb-2">
        <FieldMenu<Grouping> label="Group by" value={grouping} look="toolbar" options={GROUPINGS} onChange={setGrouping}>
          <span className="text-muted-foreground">Group by</span>
          {GROUPINGS.find((each) => each.value === grouping)?.label}
          <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
        </FieldMenu>
        <span className="ml-auto truncate text-caption text-passive">Click a project, status or priority to change it.</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="centre-column @container px-6 pb-6">
          <table className="w-full table-fixed border-collapse text-left">
            <thead className="sticky top-0 z-10 bg-background">
              <tr className="h-9 border-b border-border">
                <th className="w-9 pl-2 font-normal">
                  <span className="flex">
                    <Checkbox
                      checked={allSelected ? true : selectedShown.length > 0 ? 'indeterminate' : false}
                      disabled={shown.length === 0}
                      onCheckedChange={handleSelectAll}
                      aria-label="Select every task shown"
                    />
                  </span>
                </th>
                {COLUMNS.map((each) => (
                  <th key={each.column} className={`font-normal ${each.head}`}>
                    <SortButton
                      label={each.label}
                      sorted={sort?.column === each.column}
                      ascending={sort?.ascending ?? true}
                      onSort={() => handleSort(each.column)}
                    />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TaskRows.grouped(shown, grouping, SampleTasks.PROJECTS).map((group) => (
                <Fragment key={group.key}>
                  {group.by !== 'none' && <GroupHeadingRow group={group} projects={SampleTasks.PROJECTS} columns={COLUMNS.length + 1} />}
                  {group.tasks.map((task) => (
                    <Fragment key={task.id}>
                      <TaskRow
                        task={task}
                        projects={SampleTasks.PROJECTS}
                        selected={selectedShown.includes(task.id)}
                        onSelect={(on) => handleSelect(task.id, on)}
                        onOpen={() => demo.selectTask(task.id)}
                        onChange={(changes) => demo.changeTasks([task.id], changes)}
                      />
                      {task.id === createdId && <CreatedGlow columns={COLUMNS.length + 1} />}
                    </Fragment>
                  ))}
                </Fragment>
              ))}
              {children && (
                <tr>
                  <td colSpan={COLUMNS.length + 1} className="pt-1">
                    {children}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p role="status" className="sr-only">
        {createdId !== null && `Created T-${createdId}`}
      </p>
      {selectedShown.length > 0 && (
        <SelectionBar
          count={selectedShown.length}
          projects={SampleTasks.PROJECTS}
          onChange={(changes) => demo.changeTasks(selectedShown, changes)}
          onDelete={handleDeleteSelected}
          onClear={() => setSelected([])}
        />
      )}
    </div>
  );
}
