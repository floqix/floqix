import { Monitor } from '@mynaui/icons-react';
import { NameCell } from './NameCell';
import { StatusCell } from './StatusCell';

// Your local machine's row, the first in the table: the app runs its host server itself, so
// there's no connection to lose, no version to show, and nothing to reconnect.
export function LocalMachineRow() {
  return (
    <tr className="h-13 border-b border-divider hover:bg-interactive-hover">
      <NameCell icon={<Monitor size={16} aria-hidden="true" />} name="Local machine" where="Where Floqix runs" />
      <td className="pl-1.5">
        <StatusCell name="Local machine" works />
      </td>
      <td className="overflow-hidden pl-1.5 text-small text-passive @max-md:invisible">–</td>
      <td className="overflow-hidden pl-1.5 text-small text-passive tabular-nums @max-lg:invisible">3</td>
      <td />
    </tr>
  );
}
