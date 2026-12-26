import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { DemoHost } from '../lib/interfaces/DemoHost';

// The icon of each kind, as the Hosts page and New project have them.
const ICONS = { local: Monitor, container: Box, ssh: Servers };

// The icon of the kind of host a project is on (host), or of the local machine without one: 16px,
// in grey.
interface HostIconProps {
  host?: DemoHost;
}

export function HostIcon({ host }: HostIconProps) {
  const Icon = ICONS[host?.kind ?? 'local'];
  return <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
}
