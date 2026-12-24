import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import { ToDoName } from './ToDoName';

// The top of a demo's Tasks page, drawn as the app's (see TasksHeader). What it says after
// how many tasks there are (count) is new: what to do to have Claude start on one, with To
// do drawn as it is in the table, and that it starts a session. In an option whose sections
// say it (saysHow), it doesn't.
interface DemoTasksHeaderProps {
  count: number;
  saysHow: boolean;
  query: string;
  onQueryChange: (query: string) => void;
  onNewTask: () => void;
}

export function DemoTasksHeader({ count, saysHow, query, onQueryChange, onNewTask }: DemoTasksHeaderProps) {
  function handleNewTask() {
    onNewTask();
  }

  return (
    <header className="flex items-start justify-between gap-4 px-2">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-heading text-foreground">Tasks</h1>
        <p className="text-control text-pretty text-muted-foreground">
          {count === 1 ? '1 task' : `${count} tasks`}
          {saysHow && (
            <>
              . Set one to <ToDoName /> and Claude starts on it in a new session.
            </>
          )}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <ToolbarSearch label="Search tasks" query={query} onQueryChange={onQueryChange} />
        <button type="button" onClick={handleNewTask} className={PageButtons.PRIMARY_SM}>
          New task
        </button>
      </div>
    </header>
  );
}
