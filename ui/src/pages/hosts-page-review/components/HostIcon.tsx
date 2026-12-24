import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { DemoHost } from '../lib/interfaces/DemoHost';

// The icon of a host's kind, as New project's rows have them: a box for a container, servers
// for an SSH host, and a monitor for the local machine.
interface HostIconProps {
  kind: DemoHost['kind'];
}

export function HostIcon({ kind }: HostIconProps) {
  const Icon = kind === 'container' ? Box : kind === 'ssh' ? Servers : Monitor;
  return <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
}
