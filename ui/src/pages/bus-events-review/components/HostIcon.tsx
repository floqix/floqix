import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { DemoHost } from '../lib/interfaces/DemoHost';

const ICONS = { local: Monitor, container: Box, ssh: Servers };

// The icon of a host's kind (kind), which the Hosts page has too, 15px and grey, as a menu's are.
interface HostIconProps {
  kind: DemoHost['kind'];
}

export function HostIcon({ kind }: HostIconProps) {
  const Icon = ICONS[kind];
  return <Icon size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
}
