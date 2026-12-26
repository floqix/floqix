import { useRef, type RefObject } from 'react';
import { Box, Monitor, Servers } from '@mynaui/icons-react';
import type { HostListing } from '../lib/HostListing';
import { HostActionsMenu } from './HostActionsMenu';
import { HostStatusCell } from './HostStatusCell';
import { HostVersionCell } from './HostVersionCell';
import { SessionCounts } from './SessionCounts';

// The icon of each kind, as New project's rows have them.
const ICONS = { local: Monitor, container: Box, ssh: Servers };

// A host's row in the Hosts page's table (listing): the icon of its kind, its name, which
// opens and closes the panel beside the table (open, onToggle), its kind and address under
// it, its status, with Reconnect while it's offline (HostStatusCell), the version of its host
// server, with a link to its update when it has one (HostVersionCell, onUpdate), its sessions
// by what Claude is doing in them (SessionCounts), but while it's offline, as Claude can't
// work there then, and a ⋮ (HostActionsMenu). onReconnect takes its name's button, which has
// the focus once the host is reconnected and Reconnect has gone.
//
// Its look: a 52px row with a hairline under it, tinted 4% as you point at it and 7% while
// its panel is open; the name in 13px medium near-black, underlined while you point at it,
// over 11px grey.
interface HostTableRowProps {
  listing: HostListing;
  open: boolean;
  onToggle: () => void;
  onReconnect: (returnFocusTo: RefObject<HTMLElement | null>) => void;
  onUpdate: () => void;
  onNewProject: () => void;
  onRemove: () => void;
}

export function HostTableRow({ listing, open, onToggle, onReconnect, onUpdate, onNewProject, onRemove }: HostTableRowProps) {
  const nameRef = useRef<HTMLButtonElement>(null);
  const Icon = ICONS[listing.kind];

  function handleToggle() {
    onToggle();
  }

  function handleReconnect() {
    onReconnect(nameRef);
  }

  return (
    <tr className={`h-13 border-b border-divider ${open ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
      <td className="pr-3 pl-1.5">
        <span className="flex min-w-0 items-center gap-2.5">
          <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="flex min-w-0 flex-col items-start">
            <button
              ref={nameRef}
              type="button"
              aria-expanded={open}
              onClick={handleToggle}
              className="max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
            >
              {listing.name}
            </button>
            <span className="max-w-full truncate text-caption text-muted-foreground">{listing.where}</span>
          </span>
        </span>
      </td>
      <td className="pl-1.5">
        <HostStatusCell name={listing.name} status={listing.status} onReconnect={handleReconnect} />
      </td>
      <td className="pl-1.5">
        <HostVersionCell listing={listing} onUpdate={onUpdate} />
      </td>
      <td className="overflow-hidden pl-1.5 @max-lg:invisible">
        {listing.status === 'offline' ? <span className="text-small text-passive">–</span> : <SessionCounts sessions={listing.sessions} />}
      </td>
      <td>
        <span className="flex justify-center">
          <HostActionsMenu listing={listing} onNewProject={onNewProject} onRemove={onRemove} />
        </span>
      </td>
    </tr>
  );
}
