import { ArrowUp } from '@mynaui/icons-react';
import type { SidebarMarkProps } from '../lib/interfaces/SidebarMarkProps';

// Option C's mark on the sidebar's Hosts row: an arrow and how many hosts have an update,
// in 11px digits in the link blue, which is dark enough to read at that size, where the
// unread counts sit on a project's row.
export function UpdateCount({ count }: SidebarMarkProps) {
  const words = `${count} ${count === 1 ? 'host has' : 'hosts have'} an update`;
  return (
    <span title={words} className="flex shrink-0 items-center gap-0.5 text-caption font-normal text-link tabular-nums">
      <ArrowUp size={12} aria-hidden="true" />
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">{words}</span>
    </span>
  );
}
