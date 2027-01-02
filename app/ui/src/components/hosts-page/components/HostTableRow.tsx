import { useEffect, useRef, type createRef, type MouseEvent } from 'react';
import { Availabilities } from '@/lib/availability/availabilities';
import type { HostListing } from '../lib/interfaces/HostListing';
import { HostActionsMenu } from './HostActionsMenu';
import { HostIcon } from './HostIcon';
import { HostStatusCell } from './HostStatusCell';
import { HostVersionCell } from './HostVersionCell';
import { SessionCounts } from './SessionCounts';

// A host's row in the Hosts page's table (listing): the icon of its kind, its name over its kind
// and address, its status, with Reconnect where that puts something right (reconnects;
// HostStatusCell), the version of its host server, with a link to its update when it has one
// (HostVersionCell, onUpdate), its sessions by what Claude is doing in them (SessionCounts), but
// while it's offline, as the app can't tell then, and a ⋮ (HostActionsMenu).
//
// As the user asked, a click opens the host's page (onOpen), anywhere on the row but on its other
// buttons. The name is the button that does so for the keyboard and for screen readers. It takes
// the focus once you're back from that page (returned), and once the host is reconnected or
// updated, and Reconnect or Update to has gone, as onReconnect and onUpdate take it.
//
// Its look: a 52px row with a hairline under it, tinted 4% as you point at it; the name in 13px
// medium near-black, underlined while you point at it, over 11px grey. A long name is truncated,
// and pointing at it shows all of it, as its page does.
interface HostTableRowProps {
  listing: HostListing;
  reconnects: boolean;
  returned: boolean;
  onOpen: () => void;
  onReconnect: (returnFocusTo: ReturnType<typeof createRef<HTMLElement>>) => void;
  onUpdate: (returnFocusTo: ReturnType<typeof createRef<HTMLElement>>) => void;
  onNewProject: () => void;
  onRemove: () => void;
}

export function HostTableRow({ listing, reconnects, returned, onOpen, onReconnect, onUpdate, onNewProject, onRemove }: HostTableRowProps) {
  const nameRef = useRef<HTMLButtonElement>(null);
  const { id, name, kind, where, status, sessions } = listing;

  useEffect(() => {
    if (returned) nameRef.current?.focus({ preventScroll: true });
  }, [returned]);

  // A click in the menu or the dialog that the row opened reaches it too, as React hands an
  // event on to what drew the element.
  function handleClick(event: MouseEvent<HTMLTableRowElement>) {
    if (!(event.target instanceof Element) || !event.currentTarget.contains(event.target)) return;
    if (!event.target.closest('button')) onOpen();
  }

  function handleOpen() {
    onOpen();
  }

  function handleReconnect() {
    onReconnect(nameRef);
  }

  function handleUpdate() {
    onUpdate(nameRef);
  }

  return (
    <tr data-logged-as={`host ${id}`} onClick={handleClick} className="h-13 cursor-pointer border-b border-divider hover:bg-interactive-hover">
      <td className="pr-3 pl-1.5">
        <span className="flex min-w-0 items-center gap-2.5">
          <HostIcon kind={kind} />
          <span className="flex min-w-0 flex-col items-start">
            <button
              ref={nameRef}
              type="button"
              title={name}
              onClick={handleOpen}
              className="max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
            >
              {name}
            </button>
            <span className="max-w-full truncate text-caption text-muted-foreground">{where}</span>
          </span>
        </span>
      </td>
      <td className="pl-1.5">
        <HostStatusCell name={name} status={status} onReconnect={reconnects ? handleReconnect : undefined} />
      </td>
      <td className="overflow-hidden pl-1.5 @max-sm:invisible">
        <HostVersionCell listing={listing} onUpdate={handleUpdate} />
      </td>
      <td className="overflow-hidden pl-1.5 @max-lg:invisible">
        {status === Availabilities.OFFLINE ? <span className="text-small text-passive">–</span> : <SessionCounts sessions={sessions} />}
      </td>
      <td>
        <span className="flex justify-center">
          <HostActionsMenu listing={listing} onNewProject={onNewProject} onRemove={onRemove} />
        </span>
      </td>
    </tr>
  );
}
