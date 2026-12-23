import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ToolbarSearch } from '@/components/skills-page/components/ToolbarSearch';

// The top of the Tasks page, drawn as the Skills page's is: "Tasks" in the pages' 21px
// heading, with how many tasks there are under it in 13px grey (count), and at its right,
// at the heading's height, the Skills page's search (ToolbarSearch), whose words narrow
// the tasks shown (query, through onQueryChange), and New task, the page's near-black
// button, which makes a task in no project (onNewTask).
interface DashboardHeaderProps {
  count: number;
  query: string;
  onQueryChange: (query: string) => void;
  onNewTask: () => void;
}

export function DashboardHeader({ count, query, onQueryChange, onNewTask }: DashboardHeaderProps) {
  function handleNewTask() {
    onNewTask();
  }

  return (
    <header className="flex items-start justify-between gap-4 px-2">
      <div className="flex min-w-0 flex-col gap-1">
        <h4 className="text-heading text-foreground">Tasks</h4>
        <p className="text-control text-pretty text-muted-foreground">
          {count === 1 ? '1 task' : `${count} tasks`} for Claude, written down for later.
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <ToolbarSearch label="Search tasks" query={query} onQueryChange={onQueryChange} />
        <button type="button" onClick={handleNewTask} className={DIALOG_BUTTONS_SMALL.primary}>
          New task
        </button>
      </div>
    </header>
  );
}
