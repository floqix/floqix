import type { SidebarMarkProps } from '../lib/interfaces/SidebarMarkProps';

// Option A's mark on the sidebar's Hosts row: a 6px dot in the accent blue, the blue of the
// app's own update banner, which a screen reader hears as how many hosts have an update.
export function UpdateDot({ count }: SidebarMarkProps) {
  const words = `${count} ${count === 1 ? 'host has' : 'hosts have'} an update`;
  return (
    <span title={words} className="flex size-4 shrink-0 items-center justify-center">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-blue" />
      <span className="sr-only">{words}</span>
    </span>
  );
}
