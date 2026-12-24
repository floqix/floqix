import { Fragment, useState } from 'react';
import { ChevronDown } from '@mynaui/icons-react';
import { Checkbox } from '@/components/common/Checkbox';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { CreateTaskRow } from '@/components/tasks-page/components/CreateTaskRow';
import { SortButton } from '@/components/tasks-page/components/column-headers/components/SortButton';
import { FieldMenu } from '@/components/tasks-page/components/FieldMenu';
import { GroupHeadingRow } from '@/components/tasks-page/components/GroupHeadingRow';
import { TaskColumns } from '@/components/tasks-page/lib/taskColumns';
import { TaskRows, type Grouping, type SortColumn, type TaskSort } from '@/components/tasks-page/lib/taskRows';
import type { Task } from '@/lib/bridge';
import type { DemoTasks } from '@/pages/task-pickup-review/lib/demoTasks';
import type { PickupOption } from '@/pages/task-pickup-review/lib/interfaces/PickupOption';
import { TaskTurns } from '@/pages/task-pickup-review/lib/taskTurns';
import { DemoSelectionBar } from './components/DemoSelectionBar';
import { DemoTaskRow } from './components/DemoTaskRow';
import { DemoTasksHeader } from './components/DemoTasksHeader';
import { TurnHeadingRow } from './components/TurnHeadingRow';

// The columns of a demo's table between the checkbox's and the ⋮'s: the field each shows
// (column), or its task's session, its name in the column header (label), and how wide it
// is, which is nothing where it's hidden (width).
const COLUMNS: { column: SortColumn | 'session'; label: string; width: string }[] = [
  { column: 'id', label: 'ID', width: 'w-12 @max-2xl:invisible @max-2xl:w-0' },
  { column: 'name', label: 'Name', width: '' },
  { column: 'project', label: 'Project', width: 'w-24 @max-md:invisible @max-md:w-0' },
  { column: 'status', label: 'Status', width: 'w-25' },
  { column: 'priority', label: 'Priority', width: 'w-24 @max-2xl:w-16 @max-md:invisible @max-md:w-0' },
  { column: 'session', label: 'Session', width: 'w-18' },
];

// What Group by offers: what the app's does, and in option D, which starts with it, whose
// turn it is.
type DemoGrouping = Grouping | 'turn';
const GROUPINGS: { value: DemoGrouping; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'status', label: 'Status' },
  { value: 'project', label: 'Project' },
];
const GROUPINGS_WITH_TURN: typeof GROUPINGS = [{ value: 'turn', label: 'Whose turn' }, ...GROUPINGS];

// A demo's Tasks page, drawn from the app's own parts and laid out as the app's is (see
// TasksPage): it sorts, groups, searches, selects and changes the demo's tasks (demo) as
// that does. What the review adds is in its header (DemoTasksHeader), its rows, with their
// sessions in a column of their own (DemoTaskRow), and the bar for those selected
// (DemoSelectionBar), and in option D, the rows are in sections (TaskTurns, TurnHeadingRow).
interface DemoTasksPageProps {
  demo: DemoTasks;
  option: PickupOption;
}

export function DemoTasksPage({ demo, option }: DemoTasksPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TaskSort | null>(null);
  const [grouping, setGrouping] = useState<DemoGrouping>(option.turns ? 'turn' : 'none');
  const [selected, setSelected] = useState<number[]>([]);
  const groupings = option.turns ? GROUPINGS_WITH_TURN : GROUPINGS;
  const projects = demo.projects();
  const found = TaskRows.found(demo.tasks(), query);
  const shown = sort ? TaskRows.sorted(found, sort, projects) : found;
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

  function handleClearSelection() {
    setSelected([]);
  }

  function handleClearSearch() {
    setQuery('');
  }

  function handleCreateTask(name: string) {
    setQuery('');
    demo.createTask(name);
  }

  function taskRow(task: Task) {
    return (
      <DemoTaskRow
        key={task.id}
        demo={demo}
        task={task}
        option={option}
        selected={selectedShown.includes(task.id)}
        onSelect={(on) => handleSelect(task.id, on)}
      />
    );
  }

  return (
    <div className="relative flex flex-1 flex-col">
      <div className="shrink-0 px-2 pt-6 pb-3">
        <DemoTasksHeader
          count={demo.tasks().length}
          saysHow={grouping !== 'turn'}
          query={query}
          onQueryChange={setQuery}
          onNewTask={demo.showNewTask}
        />
      </div>
      <div className="flex shrink-0 items-center gap-2 px-4 pb-2">
        <FieldMenu<DemoGrouping> label="Group by" value={grouping} look="toolbar" options={groupings} onChange={setGrouping}>
          <span className="text-muted-foreground">Group by</span>
          {groupings.find((each) => each.value === grouping)?.label}
          <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
        </FieldMenu>
        <span className="ml-auto truncate text-caption text-passive">Click a task to edit it, or its project, status or priority to change it here.</span>
      </div>
      <div className="@container px-4 pb-14">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="h-9 border-b border-border">
              <th className="w-8 font-normal">
                <span className="flex justify-center">
                  <Checkbox
                    checked={allSelected ? true : selectedShown.length > 0 ? 'indeterminate' : false}
                    disabled={shown.length === 0}
                    onCheckedChange={handleSelectAll}
                    aria-label="Select every task shown"
                  />
                </span>
              </th>
              {COLUMNS.map(({ column, label, width }) => (
                <th key={column} className={`overflow-hidden font-normal ${width}`}>
                  {column === 'session' ? (
                    <span className="block px-1.5 text-small font-medium text-muted-foreground">{label}</span>
                  ) : (
                    <SortButton label={label} sorted={sort?.column === column} ascending={sort?.ascending ?? true} onSort={() => handleSort(column)} />
                  )}
                </th>
              ))}
              <th className="w-8 overflow-hidden font-normal @max-md:invisible @max-md:w-0">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {grouping === 'turn'
              ? TaskTurns.grouped(shown).map(({ turn, tasks }) => (
                  <Fragment key={turn.label}>
                    <TurnHeadingRow turn={turn} count={tasks.length} />
                    {tasks.map(taskRow)}
                  </Fragment>
                ))
              : TaskRows.grouped(shown, grouping, projects).map((group) => (
                  <Fragment key={group.key}>
                    {group.by !== 'none' && <GroupHeadingRow group={group} projects={projects} />}
                    {group.tasks.map(taskRow)}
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
            <CreateTaskRow onCreate={handleCreateTask} />
          </tbody>
        </table>
      </div>
      {selectedShown.length > 0 && (
        <DemoSelectionBar demo={demo} ids={selectedShown} start={Boolean(option.start)} onClear={handleClearSelection} />
      )}
    </div>
  );
}
