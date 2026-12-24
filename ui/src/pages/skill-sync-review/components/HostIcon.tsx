import { Box, Servers } from '@mynaui/icons-react';
import type { SyncTarget } from '@/pages/skill-sync-review/lib/interfaces/SyncTarget';

// The icon of a target's host, as the sidebar has it: a box for a container, and servers
// for an SSH host.
interface HostIconProps {
  kind: SyncTarget['kind'];
}

export function HostIcon({ kind }: HostIconProps) {
  const Icon = kind === 'container' ? Box : Servers;
  return <Icon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
}
