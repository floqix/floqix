import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { DemoHost } from '../lib/interfaces/DemoHost';

// The icon of each kind of host, as the Hosts page has them.
const ICONS = { local: Monitor, container: Box, ssh: Servers };

// The icon of a host's kind (kind), in grey: 16px in a row, or 20px beside a page's heading
// (large).
interface HostIconProps {
  kind: DemoHost['kind'];
  large?: boolean;
}

export function HostIcon({ kind, large = false }: HostIconProps) {
  const Icon = ICONS[kind];
  return <Icon size={large ? 20 : 16} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
}
