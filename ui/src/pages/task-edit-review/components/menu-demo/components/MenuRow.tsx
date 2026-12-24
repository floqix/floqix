import { DemoRow } from '@/pages/task-edit-review/components/DemoRow';
import { NameButton } from '@/pages/task-edit-review/components/NameButton';
import type { OptionRowProps } from '@/pages/task-edit-review/lib/OptionRowProps';
import { TaskMenu } from './TaskMenu';

// Option D's row: it ends in a ⋮, always there, whose menu edits the task on its own page,
// marks it done, or deletes it (TaskMenu). A click on its name opens it, as now.
export function MenuRow({ onOpen, onDelete, ...row }: OptionRowProps) {
  return (
    <DemoRow
      {...row}
      name={<NameButton task={row.task} onOpen={onOpen} />}
      end={
        <span className="flex justify-end pr-0.5">
          <TaskMenu task={row.task} onEdit={onOpen} onStatusChange={(status) => row.onChange({ status })} onDelete={onDelete} />
        </span>
      }
    />
  );
}
