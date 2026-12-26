import { Monitor } from '@mynaui/icons-react';
import { NameCell } from './NameCell';

// Your local machine's row, the first in the table: the app runs its host server itself, so
// there's no connection to lose, no version to show, and nothing to press.
export function LocalMachineRow() {
  return (
    <tbody className="border-b border-divider hover:bg-interactive-hover">
      <tr className="h-13">
        <NameCell icon={<Monitor size={16} aria-hidden="true" />} name="Local machine" where="Where Floqix runs" />
        <td className="pl-1.5">
          <span className="flex min-w-0 items-center gap-1.5 text-small text-foreground">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-success" />
            <span className="truncate">Connected</span>
          </span>
        </td>
        <td className="overflow-hidden pl-1.5 text-small text-passive @max-md:invisible">–</td>
        <td className="overflow-hidden pl-1.5 text-small text-passive tabular-nums @max-lg:invisible">3</td>
        <td />
      </tr>
    </tbody>
  );
}
