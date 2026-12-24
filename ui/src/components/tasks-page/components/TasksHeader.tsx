import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';

// The top of the Tasks page, drawn as the Skills page's is: "Tasks" in the pages' 21px
// heading, with how many tasks there are under it in 13px grey (count), and that setting
// one to To do has Claude start on it, as the user picked from a design review; and at its
// right, at the heading's height, the search (ToolbarSearch), whose words narrow the tasks
// shown (query, through onQueryChange), and New task, the page's near-black button, which
// opens a page to write one on (onNewTask).
//
// To do is drawn there as the table and its status menu draw it, so you know it when you see
// it there: its ring, then its name in near-black, 4px apart, never on two lines.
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
    <header className="flex items-start justify-between gap-4 px-2">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-heading text-foreground">Tasks</h1>
        <p className="text-control text-pretty text-muted-foreground">
          {count === 0 ? (
            'No tasks yet: write one down for Claude.'
          ) : (
            <>
              {count === 1 ? '1 task. Set it to ' : `${count} tasks. Set one to `}
              <span className="inline-flex items-center gap-1 align-bottom whitespace-nowrap text-foreground">
                <StatusIcon status="todo" />
                To do
              </span>{' '}
              and Claude starts on it in a new session.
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
