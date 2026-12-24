import { Pencil } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoRow } from '@/pages/task-edit-review/components/DemoRow';
import type { OptionRowProps } from '@/pages/task-edit-review/lib/OptionRowProps';

// Option A's row: the name's whole cell is one button that opens the task, and while you
// point anywhere at the row, or the button has the keyboard's focus, it ends in Edit, with
// a pencil, drawn as a page's second button is (DIALOG_BUTTONS_SMALL.secondary). Pointing
// at the cell underlines the name. As Edit shows, a long name makes room for it.
export function EditButtonRow({ onOpen, ...row }: OptionRowProps) {
  const name = row.task.name.trim() || 'New task';

  function handleOpen() {
    onOpen();
  }

  return (
    <DemoRow
      {...row}
      name={
        <button type="button" aria-label={`Edit ${name}`} onClick={handleOpen} className="group/edit flex h-9 w-full cursor-pointer items-center gap-2 text-left outline-none">
          <span className="min-w-0 flex-1 truncate text-control font-medium text-foreground decoration-link-underline underline-offset-2 group-hover/edit:underline group-focus-visible/edit:underline">
            {name}
          </span>
          <span className="hidden shrink-0 group-hover/row:flex group-focus-visible/edit:flex">
            <span className={DIALOG_BUTTONS_SMALL.secondary}>
              <Pencil size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              Edit
            </span>
          </span>
        </button>
      }
    />
  );
}
