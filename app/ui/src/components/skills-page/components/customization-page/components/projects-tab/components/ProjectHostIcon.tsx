import { Box, Servers } from '@mynaui/icons-react';
import type { Host } from '@/lib/bridge';

// The host a project is on (host), as an icon after the project's name, for where the table has no
// room for its Host column: the box or the rack that the column has for a container or an SSH host,
// 12px in light grey. Pointing at it says which host it is, and so do screen readers. A project on
// the local machine, as most are, has none.
interface ProjectHostIconProps {
  host?: Host;
}

export function ProjectHostIcon({ host }: ProjectHostIconProps) {
  if (!host) return null;

  const Icon = host.linux ? Servers : Box;
  return (
    <span title={`On ${host.name}`} className="flex shrink-0">
      <Icon size={12} aria-hidden="true" className="text-passive" />
      <span className="sr-only">, on {host.name}</span>
    </span>
  );
}
