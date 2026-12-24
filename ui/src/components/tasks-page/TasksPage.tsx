import { Fragment, useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { Project, Task } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { CreateTaskRow } from './components/CreateTaskRow';
import { FieldMenu } from './components/FieldMenu';
import { GroupHeadingRow } from './components/GroupHeadingRow';
import { SelectionBar } from './components/SelectionBar';
import { SortButton } from './components/SortButton';
import { TaskRow } from './components/TaskRow';
import { TasksHeader } from './components/TasksHeader';
import { TaskRows, type Grouping, type SortColumn, type TaskSort } from './lib/taskRows';

// The table's columns after the checkbox, each with its heading and its heading's classes,
// which give the column its width; the task's name takes what's left. Where the table is
// narrower than 42rem, Key and Created narrow to nothing, and narrower than 36rem, Status
// and Priority narrow to their icons, as TaskRow's cells do, so the names keep room to be
// read. The columns stay in the table, rather than hide, as the rows that span it all
// would otherwise make empty columns in their place.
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

// The Tasks page, which the sidebar's Tasks row opens in the chat's place, as the user
// picked from a design review: the tasks (tasks) in a table, a task to a row and a field
// to a column, as Jira's list and GitHub Projects' table lay out work items (TaskRow): its
// key, its name, which opens its page (onOpenTask), its project (from projects), its
// status and its priority, each changed in its cell (onChangeTasks), and the day it was
// made. A click on a column's heading sorts the rows by it (SortButton); Group by puts
// them under their status or their project (GroupHeadingRow). Selecting rows brings up a
// bar that changes them all at once or deletes them (SelectionBar, onDeleteTasks), and the
// last row adds tasks by name, one after another (CreateTaskRow, onCreateTask). New task
// makes a task and opens its page (onNewTask), and the search keeps the rows its words
// find (see TasksHeader). How the rows are sorted and grouped lasts while the page is open.
//
// Its look: the header, then the toolbar, then the table, in the panel's column
// (centre-column), which stays put as the panels beside it change (see ColumnArea.ref);
// the table scrolls on its own, with a thin scrollbar, its headings staying put as it
// does: 12px medium grey over a hairline, with the checkbox that selects every row shown.
// The bar floats over the page's foot, so the table leaves 80px under its last row.
interface TasksPageProps {
  tasks: Task[];
  projects: Project[];
  onNewTask: () => void;
  onCreateTask: (name: string) => void;
  onOpenTask: (id: number) => void;
  onChangeTasks: (ids: number[], changes: Partial<Omit<Task, 'id'>>) => void;
  onDeleteTasks: (ids: number[]) => void;
}

export function TasksPage({ tasks, projects, onNewTask, onCreateTask, onOpenTask, onChangeTasks, onDeleteTasks }: TasksPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TaskSort | null>(null);
  const [grouping, setGrouping] = useState<Grouping>('none');
  const [selected, setSelected] = useState<number[]>([]);
  const found = TaskRows.found(tasks, query);
  const shown = sort ? TaskRows.sorted(found, sort, projects) : found;
  // The rows selected, of those shown, as the search may hide some.
  const selectedShown = shown.filter((task) => selected.includes(task.id)).map((task) => task.id);
  const allSelected = shown.length > 0 && selectedShown.length === shown.length;

  function handleSort(column: SortColumn) {
    setSort(sort?.column === column ? { column, ascending: !sort.ascending } : { column, ascending: true });
  }

  function handleSelect(id: number, on: boolean) {
    setSelected(on ? [...selected, id] : selected.filter((each) => each !== id));
  }

  function handleSelectAll(checked: boolean | 'indeterminate') {
    setSelected(checked === true ? shown.map((task) => task.id) : []);
  }

  function handleChangeSelected(changes: Partial<Omit<Task, 'id'>>) {
    onChangeTasks(selectedShown, changes);
  }

  function handleDeleteSelected() {
    onDeleteTasks(selectedShown);
    setSelected([]);
  }

  function handleClearSelection() {
    setSelected([]);
  }

  function handleClearSearch() {
    setQuery('');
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
        <span className="ml-auto truncate text-caption text-passive">Click a project, status or priority to change it.</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="centre-column @container px-6 pb-20">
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
                  <th
                    key={each.column}
                    aria-sort={sort?.column === each.column ? (sort.ascending ? 'ascending' : 'descending') : undefined}
                    className={`font-normal ${each.head}`}
                  >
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
              {TaskRows.grouped(shown, grouping, projects).map((group) => (
                <Fragment key={group.key}>
                  {group.by !== 'none' && <GroupHeadingRow group={group} projects={projects} columns={COLUMNS.length + 1} />}
                  {group.tasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      projects={projects}
                      selected={selectedShown.includes(task.id)}
                      onSelect={(on) => handleSelect(task.id, on)}
                      onOpen={() => onOpenTask(task.id)}
                      onChange={(changes) => onChangeTasks([task.id], changes)}
                    />
                  ))}
                </Fragment>
              ))}
              {query.trim() !== '' && shown.length === 0 && (
                <tr>
                  <td colSpan={COLUMNS.length + 1}>
                    <div className="flex flex-col items-center gap-1 py-12 text-center">
                      <p className="text-control font-medium text-foreground">No tasks match.</p>
                      <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
                        Clear search
                      </button>
                    </div>
                  </td>
                </tr>
              )}
              <CreateTaskRow columns={COLUMNS.length + 1} onCreate={onCreateTask} />
            </tbody>
          </table>
        </div>
      </div>
      {selectedShown.length > 0 && (
        <SelectionBar
          count={selectedShown.length}
          projects={projects}
          onChange={handleChangeSelected}
          onDelete={handleDeleteSelected}
          onClear={handleClearSelection}
        />
      )}
    </div>
  );
}
