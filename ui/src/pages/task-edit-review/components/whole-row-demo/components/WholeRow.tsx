import { ChevronRight } from '@mynaui/icons-react';
import { DemoRow } from '@/pages/task-edit-review/components/DemoRow';
import type { OptionRowProps } from '@/pages/task-edit-review/lib/OptionRowProps';

// Option C's row: the name's button is stretched over the whole row, under its checkbox and
// its menus, so a click anywhere else on the row opens the task, while the keyboard and
// screen readers still find one button, named for the task. A chevron at the row's end, in
// light grey, says that it opens, and darkens, with the name underlined, while a click
// would open it.
export function WholeRow({ onOpen, ...row }: OptionRowProps) {
  function handleOpen() {
    onOpen();
  }

  return (
    <DemoRow
      {...row}
      name={
        <button
          type="button"
          data-open-task=""
          onClick={handleOpen}
          className="block max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
        >
          {row.task.name.trim() || 'New task'}
        </button>
      }
      end={
        <span className="flex justify-end pr-2 text-passive group-has-[[data-open-task]:hover]/row:text-foreground group-has-[[data-open-task]:focus-visible]/row:text-foreground">
          <ChevronRight size={14} aria-hidden="true" />
        </span>
      }
    />
  );
}
