import { CollapseChevron } from '@/components/common/CollapseChevron';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import { TaskColumns } from '@/components/tasks-page/lib/taskColumns';

// The heading of option B's Done group, at the table's foot: drawn as the headings that
// Group by puts over its groups are (GroupHeadingRow), but the whole of it is a button that
// opens and folds the group (open, onToggle), with a chevron under the checkboxes.
interface DoneHeadingRowProps {
  count: number;
  open: boolean;
  onToggle: () => void;
}

export function DoneHeadingRow({ count, open, onToggle }: DoneHeadingRowProps) {
  return (
    <tr>
      <td colSpan={TaskColumns.SPAN} className="pt-3">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="flex h-9 w-full cursor-pointer items-center rounded-md text-small font-medium text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
        >
          <span style={{ width: TaskColumns.CHECKBOX_WIDTH }} className="flex shrink-0 justify-center">
            <CollapseChevron open={open} animated />
          </span>
          <span className="flex items-center gap-2 pl-1.5">
            <StatusIcon status="done" />
            Done
            <span className="text-passive tabular-nums">{count}</span>
          </span>
        </button>
      </td>
    </tr>
  );
}
