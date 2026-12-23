import { NewTaskField } from '@/pages/tasks-dashboard-review/components/NewTaskField';

// The last row of option A's table, which makes tasks there one after another, as Jira's
// list does (NewTaskField, Create task), across every column (columns).
interface CreateRowProps {
  columns: number;
  onCreate: (name: string) => void;
}

export function CreateRow({ columns, onCreate }: CreateRowProps) {
  return (
    <tr>
      <td colSpan={columns} className="pt-1">
        <NewTaskField label="Create task" onCreate={onCreate} />
      </td>
    </tr>
  );
}
