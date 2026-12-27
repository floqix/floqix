import { Fragment, useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import type { Checkbox } from 'radix-ui';
import { ReorderList } from '@/components/common/reorder-list/ReorderList';
import type { Sessions } from '@/components/sidebar/services/sessions/sessions';
import type { Project, Task } from '@/lib/bridge';
import type { TaskContents } from '@/lib/interfaces/TaskContents';
import { ColumnArea } from '@/lib/columnArea';
import { ToDoNote } from '@/lib/toDoNote';
import { ColumnHeaders } from './components/column-headers/ColumnHeaders';
import { CreateTaskRow } from './components/CreateTaskRow';
import { FieldMenu } from './components/FieldMenu';
import { GroupHeadingRow } from './components/GroupHeadingRow';
import { NoTasksRow } from './components/NoTasksRow';
import { SelectionBar } from './components/SelectionBar';
import { StatusFilterMenu } from './components/StatusFilterMenu';
import { TaskRow } from './components/task-row/TaskRow';
import { TasksHeader } from './components/TasksHeader';
import { FieldMenuLooks } from './lib/field-menu-look/fieldMenuLooks';
import { StatusFilter } from './lib/statusFilter';
import type { TaskSort } from './lib/interfaces/TaskSort';
import { HeadedTaskGroup } from './lib/headedTaskGroup';
import { TaskGroupings } from './lib/task-groupings/taskGroupings';
import type { TaskColumn } from './lib/taskColumn';
import type { TaskGrouping } from './lib/taskGrouping';
import { TaskRows } from './lib/taskRows';

// The Tasks page, which the sidebar's Tasks row opens in the chat's place, as the user
// picked from a design review: the tasks (tasks) in a table, a task to a row and a field
// to a column, as Jira's list and GitHub Projects' table lay out work items (TaskRow):
// its ID, its name, which opens its page (onOpenTask), its project (from projects), its
// status, with Start until it has one, and its priority, each changed in its cell
// (onChangeTasks), a button that opens the session that works on it, if one does
// (sessionOf, onOpenSession), which may be waiting its turn (positionInLineOf), and a ⋮
// whose menu opens its page too, marks it as done or deletes it (onDeleteTasks). As Claude
// starts on a task, its row lights up together with that of its session in the sidebar.
// The rows are in the order you drag them into (ReorderList, onMoveTask). A click on a
// column header sorts them by it instead, and dragging the edge between two resizes their
// columns (ColumnHeaders); Group by puts the rows under their status or their project
// (GroupHeadingRow), each group with an order of its own, so a row is dragged only among
// those under its heading. Show leaves out the tasks at the statuses you clear in its menu,
// Done at first (StatusFilterMenu). While a column sorts the rows, they can't be dragged, as the
// column says what order they're in, until a third click on it puts them back in yours.
// The line over the table says so. A click on a row opens its task, a Ctrl- or Cmd-click
// checks or unchecks it, as a plain click does once any row is selected, and a Shift-click
// on another then selects every row between the two. Selecting rows brings up a bar that
// starts, changes or deletes them all at once (SelectionBar), and the last row creates
// tasks by name, one after another (CreateTaskRow, onCreateTask). New task opens a page to
// write one on (onNewTask), and the search keeps the rows its words find (see TasksHeader).
// How the rows are sorted, grouped, filtered and searched, which are selected and how far the table
// is scrolled last until the app closes, so coming back to the page, such as from a session
// or a task's own page, finds the table as you left it (see CentrePanel).
//
// Its look: the header, then the toolbar, whose line of words goes under its
// buttons where the column is narrower than 28rem, then the table, in the panel's column
// (centre-column), whose whole width each takes, as a chat does, and which stays put as
// the panels beside it change (see ColumnArea.ref);
// the table scrolls on its own, with a thin scrollbar, its column headers staying put as
// it does. All that's in the table lines up on its columns (see TaskColumns), and its
// edges with the header's: "Tasks" at its left and New task at its right. The bar floats
// over the page's foot, so the table leaves 80px under its last row, and a row that
// scrolls into view stops clear of it, as of the column headers.
interface TasksPageProps {
  tasks: Task[];
  projects: Project[];
  sessionOf: Sessions['sessionOf'];
  positionInLineOf: Sessions['positionInLineOf'];
  onNewTask: () => void;
  onCreateTask: (name: string) => void;
  onOpenTask: (id: number) => void;
  onOpenSession: (id: number) => void;
  onChangeTasks: (ids: number[], changes: Partial<TaskContents>) => void;
  onMoveTask: (id: number, overId: number) => void;
  onDeleteTasks: (ids: number[]) => void;
}

export function TasksPage({
  tasks,
  projects,
  sessionOf,
  positionInLineOf,
  onNewTask,
  onCreateTask,
  onOpenTask,
  onOpenSession,
  onChangeTasks,
  onMoveTask,
  onDeleteTasks,
}: TasksPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TaskSort>();
  const [grouping, setGrouping] = useState<TaskGrouping>(TaskGroupings.NONE);
  const [statuses, setStatuses] = useState(StatusFilter.DEFAULT);
  const [selected, setSelected] = useState<number[]>([]);
  // The task whose row was last checked or unchecked, by its checkbox or a Ctrl- or
  // Cmd-click, which a Shift-click selects from.
  const [anchorId, setAnchorId] = useState<number>();
  const found = TaskRows.found(tasks, query);
  const filtered = statuses.shown(found);
  const shown = sort ? TaskRows.sorted(filtered, sort, projects, sessionOf) : filtered;
  const groups = grouping.groups(shown, projects);
  // The tasks whose rows are selected, of those shown, as the search and Show may hide
  // some.
  const selectedTasks = shown.filter((task) => selected.includes(task.id));
  const selectedIds = selectedTasks.map((task) => task.id);
  // Those of them that have Start in their rows.
  const startableIds = selectedTasks.filter((task) => task.status === 'none').map((task) => task.id);

  // A task's name, for screen readers as it's dragged.
  function nameOf(id: number) {
    return tasks.find((task) => task.id === id)?.name.trim() || 'New task';
  }

  // A column header sorts the rows by its column, then the other way, then no more.
  function handleSort(column: TaskColumn) {
    if (sort?.column !== column) setSort({ column, ascending: true });
    else setSort(sort.ascending ? { column, ascending: false } : undefined);
  }

  function handleReorder(_ids: number[], id: number, overId: number) {
    onMoveTask(id, overId);
  }

  function handleSelect(id: number, on: boolean) {
    setSelected(on ? [...selected, id] : selected.filter((each) => each !== id));
    setAnchorId(id);
  }

  // The anchor stays where it is, so another Shift-click selects from the same row.
  function handleSelectRange(id: number) {
    setSelected(TaskRows.range(groups, id, anchorId));
    if (!shown.some((task) => task.id === anchorId)) setAnchorId(id);
  }

  function handleSelectAll(checked: Checkbox.CheckedState) {
    setSelected(checked === true ? shown.map((task) => task.id) : []);
  }

  // The selection goes, as its tint would hide that the rows light up.
  function handleStartSelected() {
    onChangeTasks(startableIds, { status: 'todo' });
    setSelected([]);
  }

  function handleChangeSelected(changes: Partial<TaskContents>) {
    onChangeTasks(selectedIds, changes);
  }

  function handleDeleteSelected() {
    onDeleteTasks(selectedIds);
    setSelected([]);
  }

  function handleClearSelection() {
    setSelected([]);
  }

  function handleClearSearch() {
    setQuery('');
  }

  function handleShowAll() {
    setStatuses(StatusFilter.ALL);
  }

  // The search goes as you start a new task: it might not find what you name it, and the
  // task you had just written would be missing from the table when you go back. For the same
  // reason, the two statuses it may be created at show again.
  function handleNewTask() {
    setQuery('');
    setStatuses(statuses.with('none', 'todo'));
    onNewTask();
  }

  // A search that wouldn't find a task just added by name goes too, and No status, which it
  // has, shows.
  function handleCreateTask(name: string) {
    if (TaskRows.found([{ name, description: '' }], query).length === 0) setQuery('');
    setStatuses(statuses.with('none'));
    onCreateTask(name);
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      {/* Keeps room for a scrollbar at its right, as the table under it does, so both end at
          the same place in a window too narrow for the whole column. */}
      <div ref={ColumnArea.ref} className="shrink-0 overflow-hidden pr-8.5 pl-4 [scrollbar-gutter:stable] [scrollbar-width:thin]">
        <div className="centre-column pt-6 pb-3">
          <TasksHeader count={tasks.length} query={query} onQueryChange={setQuery} onNewTask={handleNewTask} />
        </div>
        <div className="centre-column @container pb-2">
          <div className="flex items-center gap-2 @max-md:flex-wrap">
            <FieldMenu<TaskGrouping>
              label="Group by"
              value={grouping}
              look={FieldMenuLooks.TOOLBAR}
              options={TaskGroupings.ALL.map((each) => ({ value: each, label: each.label }))}
              onChange={setGrouping}
            >
              <span className="text-muted-foreground">Group by</span>
              {grouping.label}
              <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
            </FieldMenu>
            <StatusFilterMenu filter={statuses} tasks={tasks} onChange={setStatuses} />
            <span className="text-caption text-pretty text-passive @max-md:w-full @md:ml-auto">
              {sort
                ? `Sorted by ${sort.column.label}. To drag tasks, click ${sort.column.label} until its arrow is gone.`
                : 'Drag to reorder. Click a name, project, status or priority to edit it.'}
            </span>
          </div>
        </div>
      </div>
      <div
        ref={ColumnArea.ref}
        className="min-h-0 flex-1 scroll-pt-9 scroll-pb-16 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <div className="centre-column @container pb-20">
          <table className="w-full table-fixed border-collapse text-left">
            <ColumnHeaders shown={shown.length} selected={selectedIds.length} sort={sort} onSelectAll={handleSelectAll} onSort={handleSort} />
            {/* The rows of a group are in a tbody of their own, which they're dragged within. */}
            {groups.map((group) => (
              <Fragment key={group.key}>
                {group instanceof HeadedTaskGroup && (
                  <tbody>
                    <GroupHeadingRow group={group} projects={projects} />
                  </tbody>
                )}
                <ReorderList ids={group.tasks.map((task) => task.id)} nameOf={nameOf} disabled={sort !== undefined} onReorder={handleReorder}>
                  <tbody>
                    {group.tasks.map((task) => {
                      const session = sessionOf(task);
                      return (
                        <TaskRow
                          key={task.id}
                          task={task}
                          projects={projects}
                          session={session}
                          positionInLine={session && positionInLineOf(session)}
                          selected={selectedIds.includes(task.id)}
                          selecting={selectedIds.length > 0}
                          onSelect={handleSelect}
                          onSelectRange={handleSelectRange}
                          onOpen={onOpenTask}
                          onOpenSession={onOpenSession}
                          onChange={onChangeTasks}
                          onDelete={onDeleteTasks}
                        />
                      );
                    })}
                  </tbody>
                </ReorderList>
              </Fragment>
            ))}
            <tbody>
              {shown.length === 0 && (query.trim() !== '' || tasks.length > 0) && (
                <NoTasksRow hiddenByStatus={found.length > 0} onClearSearch={handleClearSearch} onShowAll={handleShowAll} />
              )}
              <CreateTaskRow onCreate={handleCreateTask} />
            </tbody>
          </table>
        </div>
      </div>
      {selectedTasks.length > 0 && (
        <SelectionBar
          count={selectedTasks.length}
          startable={startableIds.length > 0}
          toDoNote={ToDoNote.ofAll(selectedTasks, sessionOf)}
          projects={projects}
          onStart={handleStartSelected}
          onChange={handleChangeSelected}
          onDelete={handleDeleteSelected}
          onClear={handleClearSelection}
        />
      )}
    </div>
  );
}
