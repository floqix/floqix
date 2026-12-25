import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { HostListing } from '../lib/HostListing';
import { HostActionsMenu } from './HostActionsMenu';
import { HostStatus } from './HostStatus';
import { HostStatusCell } from './HostStatusCell';
import { SessionCounts } from './SessionCounts';

// The icon of each kind, as New project's rows have them.
const ICONS = { local: Monitor, container: Box, ssh: Servers };

// A host's row in the Hosts page's table (listing): the icon of its kind, its name, which
// opens and closes the panel beside the table (open, onToggle), its kind and address under
// it, its status, with what puts a problem right (HostStatusCell), its sessions by what
// Claude is doing in them (SessionCounts), but while the app can't reach it, as it can't tell
// then, and a ⋮ (HostActionsMenu). In a very narrow table, where Status is hidden, the status
// is under the name, in place of the kind and address, and the panel has what puts it right.
//
// Its look: a 52px row with a hairline under it, tinted 4% as you point at it and 7% while
// its panel is open; the name in 13px medium near-black, underlined while you point at it,
// over 11px grey.
interface HostTableRowProps {
  listing: HostListing;
  open: boolean;
  onToggle: () => void;
  onRetry: () => void;
  onInstall: () => void;
  onSignIn: () => void;
  onNewProject: () => void;
  onRemove: () => void;
}

export function HostTableRow({ listing, open, onToggle, onRetry, onInstall, onSignIn, onNewProject, onRemove }: HostTableRowProps) {
  const Icon = ICONS[listing.kind];
  const unreached = listing.status === 'offline' || listing.status === 'not-set-up';

  function handleToggle() {
    onToggle();
  }

  return (
    <tr className={`h-13 border-b border-divider ${open ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
      <td className="pr-3 pl-1.5">
        <span className="flex min-w-0 items-center gap-2.5">
          <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="flex min-w-0 flex-col items-start">
            <button
              type="button"
              aria-expanded={open}
              onClick={handleToggle}
              className="max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
            >
              {listing.name}
            </button>
            <span className="max-w-full truncate text-caption text-muted-foreground @max-xs:hidden">{listing.where}</span>
            <span className="hidden max-w-full text-caption text-muted-foreground @max-xs:block">
              <HostStatus status={listing.status} />
            </span>
          </span>
        </span>
      </td>
      <td className="overflow-hidden pl-1.5 @max-xs:invisible">
        <HostStatusCell name={listing.name} status={listing.status} onRetry={onRetry} onInstall={onInstall} onSignIn={onSignIn} />
      </td>
      <td className="overflow-hidden pl-1.5 @max-md:invisible">
        {unreached ? <span className="text-small text-passive">–</span> : <SessionCounts sessions={listing.sessions} />}
      </td>
      <td>
        <span className="flex justify-center">
          <HostActionsMenu listing={listing} onNewProject={onNewProject} onRemove={onRemove} />
        </span>
      </td>
    </tr>
  );
}
