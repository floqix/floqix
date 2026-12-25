import { Fragment, useState, type ReactNode } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ColumnHeaders } from '@/components/tasks-page/components/column-headers/ColumnHeaders';
import { CreateTaskRow } from '@/components/tasks-page/components/CreateTaskRow';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { GroupHeadingRow } from '@/components/tasks-page/components/GroupHeadingRow';
import { SelectionBar } from '@/components/tasks-page/components/SelectionBar';
import { TasksHeader } from '@/components/tasks-page/components/TasksHeader';
import { TaskColumns } from '@/components/tasks-page/lib/taskColumns';
import { TaskRows, type Grouping, type SortColumn, type TaskSort } from '@/components/tasks-page/lib/taskRows';
import type { Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';
import { ToDoNote } from '@/lib/toDoNote';
import { DemoTasks } from '../lib/demoTasks';
import { DemoRows } from './DemoRows';
import { DoneHeadingRow } from './DoneHeadingRow';

const GROUPINGS: { value: Grouping; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'status', label: 'Status' },
  { value: 'project', label: 'Project' },
];

// The Tasks page as a demo draws it, from the app's own parts, in a box: its header and
// search, Group by with the option's own control after it (control), and the table, which
// shows the tasks that the option lets through (shows). A search looks through every task,
// unless the option's filter narrows it too (filtersSearch). With foldsDone, the done tasks
// go in a group of their own at the table's foot instead, folded until you open it, or
// until a search finds some of them. Under the box, a button has Claude finish a task, to
// see what becomes of its row while you only watch.
interface DemoTasksPageProps {
  demo: DemoTasks;
  control?: ReactNode;
  shows?: (task: Task) => boolean;
  filtersSearch?: boolean;
  foldsDone?: boolean;
}

export function DemoTasksPage({ demo, control, shows = () => true, filtersSearch = false, foldsDone = false }: DemoTasksPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TaskSort | null>(null);
  const [grouping, setGrouping] = useState<Grouping>('none');
  const [selected, setSelected] = useState<number[]>([]);
  const [anchorId, setAnchorId] = useState<number | null>(null);
  const [doneOpen, setDoneOpen] = useState(false);

  const searching = query.trim() !== '';
  const found = TaskRows.found(demo.all(), query).filter((task) => (searching && !filtersSearch) || shows(task));
  const ordered = sort ? TaskRows.sorted(found, sort, DemoTasks.PROJECTS, DemoTasks.sessionOf) : found;
  const done = foldsDone ? ordered.filter((task) => task.status === 'done') : [];
  const groups = TaskRows.grouped(foldsDone ? ordered.filter((task) => task.status !== 'done') : ordered, grouping, DemoTasks.PROJECTS);
  const doneShown = doneOpen || searching ? done : [];
  const shownGroups = [...groups, { key: 'folded', by: 'none' as const, tasks: doneShown }];
  const shown = shownGroups.flatMap((group) => group.tasks);
  const selectedTasks = shown.filter((task) => selected.includes(task.id));
  const selectedIds = selectedTasks.map((task) => task.id);
  const startableIds = selectedTasks.filter((task) => task.status === 'none').map((task) => task.id);
  const next = demo.nextToFinish();

  function handleSort(column: SortColumn) {
    if (sort?.column !== column) setSort({ column, ascending: true });
    else setSort(sort.ascending ? { column, ascending: false } : null);
  }

  function handleSelect(id: number, on: boolean) {
    setSelected(on ? [...selected, id] : selected.filter((each) => each !== id));
    setAnchorId(id);
  }

  function handleSelectOnly(id: number) {
    setSelected([id]);
    setAnchorId(id);
  }

  function handleSelectRange(id: number) {
    setSelected(TaskRows.range(shownGroups, anchorId, id));
  }

  function handleSelectAll(checked: boolean | 'indeterminate') {
    setSelected(checked === true ? shown.map((task) => task.id) : []);
  }

  function handleStartSelected() {
    demo.change(startableIds, { status: 'todo' });
    setSelected([]);
  }

  function handleChangeSelected(changes: Partial<Omit<Task, 'id'>>) {
    demo.change(selectedIds, changes);
  }

  function handleDeleteSelected() {
    demo.delete(selectedIds);
    setSelected([]);
  }

  function handleClearSelection() {
    setSelected([]);
  }

  function handleToggleDone() {
    setDoneOpen(!doneOpen);
  }

  function handleNewTask() {
    demo.create('New task');
  }

  function handleFinish() {
    if (next) demo.change([next.id], { status: 'done' });
  }

  const rows = { demo, selected: selectedIds, sorted: sort !== null, onSelect: handleSelect, onSelectOnly: handleSelectOnly, onSelectRange: handleSelectRange };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative flex h-[560px] flex-col overflow-hidden rounded-[10px] border border-border bg-background">
        <div className="shrink-0 px-2 pt-5 pb-3">
          <TasksHeader count={demo.all().length} query={query} onQueryChange={setQuery} onNewTask={handleNewTask} />
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 px-4 pb-2">
          <FieldMenu<Grouping> label="Group by" value={grouping} look="toolbar" options={GROUPINGS} onChange={setGrouping}>
            <span className="text-muted-foreground">Group by</span>
            {GROUPINGS.find((each) => each.value === grouping)?.label}
            <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
          </FieldMenu>
          {control}
        </div>
        <div className="@container min-h-0 flex-1 overflow-y-auto px-4 pb-20 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <table className="w-full table-fixed border-collapse text-left">
            <ColumnHeaders shown={shown.length} selected={selectedIds.length} sort={sort} onSelectAll={handleSelectAll} onSort={handleSort} />
            {groups.map((group) => (
              <Fragment key={group.key}>
                {group.by !== 'none' && (
                  <tbody>
                    <GroupHeadingRow group={group} projects={DemoTasks.PROJECTS} />
                  </tbody>
                )}
                <DemoRows {...rows} tasks={group.tasks} />
              </Fragment>
            ))}
            <tbody>
              {searching && shown.length === 0 && (
                <tr>
                  <td colSpan={TaskColumns.SPAN} className="py-10 text-center text-control font-medium text-foreground">
                    No tasks match.
                  </td>
                </tr>
              )}
              <CreateTaskRow onCreate={demo.create} />
              {done.length > 0 && <DoneHeadingRow count={done.length} open={doneShown.length > 0} onToggle={handleToggleDone} />}
            </tbody>
            {doneShown.length > 0 && <DemoRows {...rows} tasks={doneShown} />}
          </table>
        </div>
        {selectedTasks.length > 0 && (
          <SelectionBar
            count={selectedTasks.length}
            startable={startableIds.length > 0}
            toDoNote={ToDoNote.ofAll(selectedTasks, DemoTasks.sessionOf)}
            projects={DemoTasks.PROJECTS}
            onStart={handleStartSelected}
            onChange={handleChangeSelected}
            onDelete={handleDeleteSelected}
            onClear={handleClearSelection}
          />
        )}
      </div>
      <div className="flex justify-center">
        <button type="button" disabled={!next} onClick={handleFinish} className={DIALOG_BUTTONS_SMALL.secondary}>
          {next ? `Have Claude set ${TaskFields.displayId(next)} to Done` : 'Every task is done'}
        </button>
      </div>
    </div>
  );
}
