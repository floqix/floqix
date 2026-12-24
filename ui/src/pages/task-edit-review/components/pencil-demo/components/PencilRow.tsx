import { EditButton } from '@/components/common/EditButton';
import { TaskFields } from '@/components/tasks-page/lib/taskFields';
import { DemoRow } from '@/pages/task-edit-review/components/DemoRow';
import { NameButton } from '@/pages/task-edit-review/components/NameButton';
import type { OptionRowProps } from '@/pages/task-edit-review/lib/OptionRowProps';

// Option B's row: it ends in the app's own Edit button (EditButton), the grey pencil of a
// queued message, which is always there and opens the task, as a click on its name does
// now.
export function PencilRow({ onOpen, ...row }: OptionRowProps) {
  return (
    <DemoRow
      {...row}
      name={<NameButton task={row.task} onOpen={onOpen} />}
      end={
        <span className="flex justify-end">
          <EditButton label={`Edit ${TaskFields.key(row.task)}`} onEdit={onOpen} />
        </span>
      }
    />
  );
}
