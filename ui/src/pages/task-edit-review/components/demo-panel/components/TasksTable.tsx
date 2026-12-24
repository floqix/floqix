import { Fragment, useState, type ComponentType } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { CreateTaskRow } from '@/components/tasks-page/components/CreateTaskRow';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { GroupHeadingRow } from '@/components/tasks-page/components/GroupHeadingRow';
import { SelectionBar } from '@/components/tasks-page/components/SelectionBar';
import { SortButton } from '@/components/tasks-page/components/SortButton';
import { TasksHeader } from '@/components/tasks-page/components/TasksHeader';
import { TaskRows, type Grouping, type SortColumn, type TaskSort } from '@/components/tasks-page/lib/taskRows';
import type { Project, Task } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import type { OptionRowProps } from '@/pages/task-edit-review/lib/OptionRowProps';

// The table's columns after the checkbox, as the app's Tasks page has them.
const COLUMNS: { column: SortColumn; label: string; head: string }[] = [
  { column: 'key', label: 'Key', head: 'w-14 overflow-hidden @max-2xl:invisible @max-2xl:w-0' },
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

// The app's Tasks page (TasksPage), made of its own parts, with two changes: its rows are
// the option's (Row), which may end in a narrow column of their own, named endHeading for
// screen readers; and the hint over the table says how to edit a task as well. See
// TasksPage for the rest.
interface TasksTableProps {
  tasks: Task[];
  projects: Project[];
  Row: ComponentType<OptionRowProps>;
  endHeading?: string;
  onNewTask: () => void;
  onCreateTask: (name: string) => void;
  onOpenTask: (id: number) => void;
  onChangeTasks: (ids: number[], changes: Partial<Omit<Task, 'id'>>) => void;
  onDeleteTasks: (ids: number[]) => void;
}

export function TasksTable({ tasks, projects, Row, endHeading, onNewTask, onCreateTask, onOpenTask, onChangeTasks, onDeleteTasks }: TasksTableProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TaskSort | null>(null);
  const [grouping, setGrouping] = useState<Grouping>('none');
  const [selected, setSelected] = useState<number[]>([]);
  const found = TaskRows.found(tasks, query);
  const shown = sort ? TaskRows.sorted(found, sort, projects) : found;
  const selectedShown = shown.filter((task) => selected.includes(task.id)).map((task) => task.id);
  const allSelected = shown.length > 0 && selectedShown.length === shown.length;
  const columns = COLUMNS.length + (endHeading ? 2 : 1);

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
    onDeleteTasks(selectedShown);
    setSelected([]);
  }

  return (
    <div ref={ColumnArea.ref} className="relative flex h-full min-h-0 flex-col">
      <div className="centre-column shrink-0 px-4 pt-6 pb-3">
        <TasksHeader count={tasks.length} query={query} onQueryChange={setQuery} onNewTask={onNewTask} />
      </div>
      <div className="centre-column flex shrink-0 items-center gap-2 px-6 pb-2">
        <FieldMenu<Grouping> label="Group by" value={grouping} look="toolbar" options={GROUPINGS} onChange={setGrouping}>
          <span className="text-muted-foreground">Group by</span>
          {GROUPINGS.find((each) => each.value === grouping)?.label}
          <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
        </FieldMenu>
        <span className="ml-auto truncate text-caption text-passive">Click a task to edit it, or its project, status or priority to change it here.</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="centre-column @container px-6 pb-20">
          <table className="w-full table-fixed border-collapse text-left">
            <thead className="sticky top-0 z-20 bg-background">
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
                  <th
                    key={each.column}
                    aria-sort={sort?.column === each.column ? (sort.ascending ? 'ascending' : 'descending') : undefined}
                    className={`font-normal ${each.head}`}
                  >
                    <SortButton label={each.label} sorted={sort?.column === each.column} ascending={sort?.ascending ?? true} onSort={() => handleSort(each.column)} />
                  </th>
                ))}
                {endHeading && (
                  <th className="w-9 font-normal">
                    <span className="sr-only">{endHeading}</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {TaskRows.grouped(shown, grouping, projects).map((group) => (
                <Fragment key={group.key}>
                  {group.by !== 'none' && <GroupHeadingRow group={group} projects={projects} columns={columns} />}
                  {group.tasks.map((task) => (
                    <Row
                      key={task.id}
                      task={task}
                      projects={projects}
                      selected={selectedShown.includes(task.id)}
                      onSelect={(on) => handleSelect(task.id, on)}
                      onOpen={() => onOpenTask(task.id)}
                      onChange={(changes) => onChangeTasks([task.id], changes)}
                      onDelete={() => onDeleteTasks([task.id])}
                    />
                  ))}
                </Fragment>
              ))}
              {query.trim() !== '' && shown.length === 0 && (
                <tr>
                  <td colSpan={columns}>
                    <div className="flex flex-col items-center gap-1 py-12 text-center">
                      <p className="text-control font-medium text-foreground">No tasks match.</p>
                      <button type="button" onClick={() => setQuery('')} className={PageButtons.QUIET_SM}>
                        Clear search
                      </button>
                    </div>
                  </td>
                </tr>
              )}
              <CreateTaskRow columns={columns} onCreate={onCreateTask} />
            </tbody>
          </table>
        </div>
      </div>
      {selectedShown.length > 0 && (
        <SelectionBar
          count={selectedShown.length}
          projects={projects}
          onChange={(changes) => onChangeTasks(selectedShown, changes)}
          onDelete={handleDeleteSelected}
          onClear={() => setSelected([])}
        />
      )}
    </div>
  );
}
