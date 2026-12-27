import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { ListingKind } from '../lib/listing-kind/listingKind';
import { LocalMachineKind } from '../lib/listing-kind/localMachineKind';
import { SshHostKind } from '../lib/listing-kind/sshHostKind';

// The icon of a host's kind (kind), in grey: 16px in the Hosts page's table, or 20px beside the
// heading of the host's own page (large).
interface HostIconProps {
  kind: ListingKind;
  large?: boolean;
}

export function HostIcon({ kind, large = false }: HostIconProps) {
  // The icon of each kind, as New project's rows have them.
  let Icon = Box;
  if (kind instanceof LocalMachineKind) Icon = Monitor;
  if (kind instanceof SshHostKind) Icon = Servers;
  return <Icon size={large ? 20 : 16} aria-hidden="true" className="shrink-0 text-muted-foreground" />;
}
