import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';

// The top of the Tasks page, drawn as the Skills page's is: "Tasks" in the pages' 21px
// heading, with how many tasks there are under it in 13px grey (count), and that Claude
// picks up those at To do, as nothing else on the page says so; and at its right, at the
// heading's height, the search (ToolbarSearch), whose words narrow the tasks shown (query,
// through onQueryChange), and New task, the page's near-black button, which opens a page
// to write one on (onNewTask). Narrower than 28rem, the grey line goes on under the search
// and New task, which would leave it a word or two to a line.
interface TasksHeaderProps {
  count: number;
  query: string;
  onQueryChange: (query: string) => void;
  onNewTask: () => void;
}

export function TasksHeader({ count, query, onQueryChange, onNewTask }: TasksHeaderProps) {
  function handleNewTask() {
    onNewTask();
  }

  return (
    <header className="@container px-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1">
        <h1 className="text-heading text-foreground">Tasks</h1>
        <div className="flex items-center gap-1 @md:row-span-2">
          <ToolbarSearch label="Search tasks" query={query} onQueryChange={onQueryChange} />
          <button type="button" onClick={handleNewTask} className={PageButtons.PRIMARY_SM}>
            New task
          </button>
        </div>
        <p className="text-control text-pretty text-muted-foreground @max-md:col-span-2">
          {count === 0 ? 'No tasks yet: write one down for Claude.' : `${count === 1 ? '1 task' : `${count} tasks`}. Claude picks up the ones you set to To do.`}
        </p>
      </div>
    </header>
  );
}
