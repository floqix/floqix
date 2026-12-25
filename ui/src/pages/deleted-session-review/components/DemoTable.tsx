import { useState, type ComponentType } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ColumnHeaders } from '@/components/tasks-page/components/column-headers/ColumnHeaders';
import type { SortColumn, TaskSort } from '@/components/tasks-page/lib/taskRows';
import { TaskFields } from '@/lib/taskFields';
import { DeletedIcons } from '../lib/deletedIcons';
import { DemoTasks } from '../lib/demoTasks';
import type { DeletedSessionCellProps } from '../lib/interfaces/DeletedSessionCellProps';
import { DemoRow } from './DemoRow';

// The Tasks page's table as an option draws it, with its own cell (Cell) for a task whose
// session was deleted. Under it, a button deletes the next session there is, another starts
// the demo over, and three more pick the icon.
interface DemoTableProps {
  Cell: ComponentType<DeletedSessionCellProps>;
}

export function DemoTable({ Cell }: DemoTableProps) {
  const demo = DemoTasks.useDemoTasks();
  const [sort, setSort] = useState<TaskSort | null>(null);
  const [picked, setPicked] = useState(DeletedIcons.ALL[0]);
  const [note, setNote] = useState('');
  const next = demo.nextWithSession();

  function handleSort(column: SortColumn) {
    if (sort?.column !== column) setSort({ column, ascending: true });
    else setSort(sort.ascending ? { column, ascending: false } : null);
  }

  function handleDeleteSession() {
    if (!next) return;
    demo.deleteSession(next.id);
    setNote(`The session on ${TaskFields.displayId(next)} is deleted. The task stays at ${TaskFields.statusLabel(next.status)}.`);
  }

  function handleReset() {
    demo.reset();
    setSort(null);
    setNote('');
  }

  // Selecting rows is left out, so the checkbox over them has none to select.
  function handleSelectAll() {}

  return (
    <div className="flex flex-col gap-3">
      <div className="@container relative rounded-lg border border-border bg-background px-2 pb-2">
        <table className="w-full table-fixed border-collapse text-left">
          <ColumnHeaders shown={0} selected={0} sort={sort} onSelectAll={handleSelectAll} onSort={handleSort} />
          <tbody>
            {demo.sorted(sort).map((task) => (
              <DemoRow key={task.id} demo={demo} task={task} Cell={Cell} Icon={picked.Icon} onNote={setNote} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {next && (
          <button type="button" onClick={handleDeleteSession} className={PageButtons.SECONDARY_SM}>
            Delete the session on {TaskFields.displayId(next)}
          </button>
        )}
        <button type="button" onClick={handleReset} className={PageButtons.QUIET_SM}>
          Start over
        </button>
        <span role="group" aria-label="Icon" className="ml-auto flex items-center gap-1">
          <span className="text-small text-muted-foreground">Icon</span>
          {DeletedIcons.ALL.map((each) => (
            <button
              key={each.name}
              type="button"
              aria-label={each.name}
              title={each.name}
              aria-pressed={each === picked}
              onClick={() => setPicked(each)}
              className="flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover aria-pressed:bg-interactive-active aria-pressed:text-foreground"
            >
              <each.Icon size={14} aria-hidden="true" />
            </button>
          ))}
        </span>
      </div>
      <p role="status" className="min-h-5 text-small text-muted-foreground">
        {note}
      </p>
    </div>
  );
}
