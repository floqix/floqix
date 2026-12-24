import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';

// The top of a demo's Tasks page, drawn as the app's (TasksHeader): "Tasks", how many
// there are (count), the search (query, through onQueryChange), and New task (onNewTask),
// left out where the page always has somewhere to write one.
interface DemoTasksHeaderProps {
  count: number;
  query: string;
  onQueryChange: (query: string) => void;
  onNewTask?: () => void;
}

export function DemoTasksHeader({ count, query, onQueryChange, onNewTask }: DemoTasksHeaderProps) {
  function handleNewTask() {
    onNewTask?.();
  }

  return (
    <header className="flex items-start justify-between gap-4 px-2">
      <div className="flex min-w-0 flex-col gap-1">
        <h4 className="text-heading text-foreground">Tasks</h4>
        <p className="text-control text-pretty text-muted-foreground">
          {count === 0 ? 'No tasks yet: write one down for Claude.' : `${count === 1 ? '1 task' : `${count} tasks`} for Claude, written down for later.`}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <ToolbarSearch label="Search tasks" query={query} onQueryChange={onQueryChange} />
        {onNewTask && (
          <button type="button" onClick={handleNewTask} className={PageButtons.PRIMARY_SM}>
            New task
          </button>
        )}
      </div>
    </header>
  );
}
