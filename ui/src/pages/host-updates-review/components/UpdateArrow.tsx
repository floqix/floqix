import { ArrowUpCircle } from '@mynaui/icons-react';
import type { SidebarMarkProps } from '../lib/interfaces/SidebarMarkProps';

// Option B's mark on the sidebar's Hosts row: the update banner's arrow, 14px, in the
// accent blue, which a screen reader hears as how many hosts have an update.
export function UpdateArrow({ count }: SidebarMarkProps) {
  const words = `${count} ${count === 1 ? 'host has' : 'hosts have'} an update`;
  return (
    <span title={words} className="flex shrink-0 items-center text-accent-blue">
      <ArrowUpCircle size={14} aria-hidden="true" />
      <span className="sr-only">{words}</span>
    </span>
  );
}
