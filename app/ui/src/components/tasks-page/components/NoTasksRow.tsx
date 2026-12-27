import { PageButtons } from '@/components/common/lib/pageButtons';
import { TaskColumns } from '@/components/tasks-page/lib/task-columns/taskColumns';

// The row the Tasks page's table has in place of the tasks while it shows none of them,
// though there are some: it says why, and has the button that shows them again. Either the
// search finds none (onClearSearch), or it finds some, or there's no search, and Show leaves
// them all out (hiddenByStatus, onShowAll).
//
// Its look: the words in 13px medium near-black in the middle of the table, with the quiet
// button under them.
interface NoTasksRowProps {
  hiddenByStatus: boolean;
  onClearSearch: () => void;
  onShowAll: () => void;
}

export function NoTasksRow({ hiddenByStatus, onClearSearch, onShowAll }: NoTasksRowProps) {
  return (
    <tr>
      <td colSpan={TaskColumns.SPAN}>
        <div className="flex flex-col items-center gap-1 py-12 text-center">
          <p className="text-control font-medium text-foreground">{hiddenByStatus ? 'No tasks at the statuses shown.' : 'No tasks match.'}</p>
          <button type="button" onClick={hiddenByStatus ? onShowAll : onClearSearch} className={PageButtons.QUIET_SM}>
            {hiddenByStatus ? 'Show all statuses' : 'Clear search'}
          </button>
        </div>
      </td>
    </tr>
  );
}
