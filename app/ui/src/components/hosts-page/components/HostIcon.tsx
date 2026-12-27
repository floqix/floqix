import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { HostListing } from '../lib/interfaces/HostListing';

// The icon of each kind, as New project's rows have them.
const ICONS = { local: Monitor, container: Box, ssh: Servers };

// The icon of a host's kind (kind), in grey: 16px in the Hosts page's table, or 20px beside the
// heading of the host's own page (large).
interface HostIconProps {
  kind: HostListing['kind'];
  large?: boolean;
}

export function HostIcon({ kind, large = false }: HostIconProps) {
  const Icon = ICONS[kind];
  return <Icon size={large ? 20 : 16} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
}
