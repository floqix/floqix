import { Fragment, useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { CreateTaskRow } from '@/components/tasks-page/components/CreateTaskRow';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { GroupHeadingRow } from '@/components/tasks-page/components/GroupHeadingRow';
import { SelectionBar } from '@/components/tasks-page/components/SelectionBar';
import { TasksHeader } from '@/components/tasks-page/components/TasksHeader';
import { TaskColumns } from '@/components/tasks-page/lib/taskColumns';
import { TaskRows, type Grouping } from '@/components/tasks-page/lib/taskRows';
import type { Task } from '@/lib/bridge';
import type { DemoTasks } from '@/pages/task-session-review/lib/demoTasks';
import type { SessionColumn } from '@/pages/task-session-review/lib/interfaces/SessionColumn';
import { DemoRow } from './components/DemoRow';
import { TableHeaders } from './components/TableHeaders';
import { SessionSort, type DemoSort, type DemoSortColumn } from './lib/sessionSort';

// What Group by offers.
const GROUPINGS: { value: Grouping; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'status', label: 'Status' },
  { value: 'project', label: 'Project' },
];

// The app's Tasks page (TasksPage), made of its own parts, with the option's column in its
// table (column), for the session that picked each task up: a click there opens the
// session's chat. Its columns keep their default widths: only the app's can be resized.
// See TasksPage for the rest.
interface TasksTableProps {
  demo: DemoTasks;
  column: SessionColumn;
}

export function TasksTable({ demo, column }: TasksTableProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<DemoSort | null>(null);
  const [grouping, setGrouping] = useState<Grouping>('none');
  const [selected, setSelected] = useState<number[]>([]);
  const projects = demo.projects();
  const found = TaskRows.found(demo.tasks(), query);
  const shown = sort ? SessionSort.sorted(found, sort, projects, demo) : found;
  const selectedShown = shown.filter((task) => selected.includes(task.id)).map((task) => task.id);

  function handleSort(by: DemoSortColumn) {
    setSort(SessionSort.clicked(by, sort));
  }

  function handleSelect(id: number, on: boolean) {
    setSelected(on ? [...selected, id] : selected.filter((each) => each !== id));
  }

  function handleSelectAll(checked: boolean | 'indeterminate') {
    setSelected(checked === true ? shown.map((task) => task.id) : []);
  }

  function handleChangeSelected(changes: Partial<Omit<Task, 'id'>>) {
    demo.changeTasks(selectedShown, changes);
  }

  function handleDeleteSelected() {
    demo.deleteTasks(selectedShown);
    setSelected([]);
  }

  function handleClearSelection() {
    setSelected([]);
  }

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <div className="shrink-0 overflow-hidden [scrollbar-gutter:stable] [scrollbar-width:thin]">
        <div className="centre-column px-4 pt-6 pb-3">
          <TasksHeader count={demo.tasks().length} query={query} onQueryChange={setQuery} onNewTask={demo.openNewTask} />
        </div>
        <div className="centre-column flex items-center gap-2 px-6 pb-2">
          <FieldMenu<Grouping> label="Group by" value={grouping} look="toolbar" options={GROUPINGS} onChange={setGrouping}>
            <span className="text-muted-foreground">Group by</span>
            {GROUPINGS.find((each) => each.value === grouping)?.label}
            <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
          </FieldMenu>
          <span className="ml-auto truncate text-caption text-passive">Click a task to edit it, or its project, status or priority to change it here.</span>
        </div>
      </div>
      <div className="min-h-0 flex-1 scroll-pt-9 scroll-pb-16 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]">
        <div className="centre-column @container px-6 pb-20">
          <table className="w-full table-fixed border-collapse text-left">
            <TableHeaders column={column} shown={shown.length} selected={selectedShown.length} sort={sort} onSelectAll={handleSelectAll} onSort={handleSort} />
            <tbody>
              {TaskRows.grouped(shown, grouping, projects).map((group) => (
                <Fragment key={group.key}>
                  {group.by !== 'none' && <GroupHeadingRow group={group} projects={projects} />}
                  {group.tasks.map((task) => {
                    const session = demo.sessionOn(task);
                    return (
                      <DemoRow
                        key={task.id}
                        task={task}
                        session={session}
                        column={column}
                        projects={projects}
                        selected={selectedShown.includes(task.id)}
                        onSelect={(on) => handleSelect(task.id, on)}
                        onOpen={() => demo.openTaskPage(task.id)}
                        onOpenSession={() => session && demo.openChat(session.id)}
                        onChange={(changes) => demo.changeTasks([task.id], changes)}
                        onDelete={() => demo.deleteTasks([task.id])}
                      />
                    );
                  })}
                </Fragment>
              ))}
              {query.trim() !== '' && shown.length === 0 && (
                <tr>
                  <td colSpan={TaskColumns.SPAN}>
                    <div className="flex flex-col items-center gap-1 py-12 text-center">
                      <p className="text-control font-medium text-foreground">No tasks match.</p>
                      <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
                        Clear search
                      </button>
                    </div>
                  </td>
                </tr>
              )}
              <CreateTaskRow onCreate={demo.createNamed} />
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
