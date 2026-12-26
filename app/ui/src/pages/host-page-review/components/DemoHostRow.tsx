import { useEffect, useRef, type MouseEvent } from 'react';
import { HostActionsMenu } from '@/components/hosts-page/components/HostActionsMenu';
import { HostVersionCell } from '@/components/hosts-page/components/HostVersionCell';
import { SessionCounts } from '@/components/hosts-page/components/SessionCounts';
import type { DemoHealth } from '../lib/demoHealth';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import { HealthStatus } from './HealthStatus';
import { HostIcon } from './HostIcon';

// A host's row in a demo's table, as the Hosts page has it (see HostTableRow), but that a click
// anywhere on it, except on its other buttons, opens the host (onOpen), as a click on a task's
// row opens the task. Its name stays the button that does so for the keyboard and for screen
// readers, and takes the focus when you come back from what it opened (returned). While the
// host's panel is open beside the table, the row is tinted (open).
interface DemoHostRowProps {
  host: DemoHost;
  health: DemoHealth;
  open: boolean;
  returned: boolean;
  onOpen: () => void;
  onReconnect: () => void;
  onUpdate: () => void;
  onNewProject: () => void;
  onRemove: () => void;
}

export function DemoHostRow({ host, health, open, returned, onOpen, onReconnect, onUpdate, onNewProject, onRemove }: DemoHostRowProps) {
  const nameRef = useRef<HTMLButtonElement>(null);
  const status = health.status();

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

  return (
    <tr onClick={handleClick} className={`h-13 cursor-pointer border-b border-divider ${open ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
      <td className="pr-3 pl-1.5">
        <span className="flex min-w-0 items-center gap-2.5">
          <HostIcon kind={host.kind} />
          <span className="flex min-w-0 flex-col items-start">
            <button
              ref={nameRef}
              type="button"
              title={host.name}
              onClick={handleOpen}
              className="max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
            >
              {host.name}
            </button>
            <span className="max-w-full truncate text-caption text-muted-foreground">{host.where}</span>
          </span>
        </span>
      </td>
      <td className="pl-1.5">
        <HealthStatus name={host.name} status={status} onReconnect={health.reconnects() ? onReconnect : undefined} />
      </td>
      <td className="overflow-hidden pl-1.5 @max-sm:invisible">
        <HostVersionCell listing={host} onUpdate={onUpdate} />
      </td>
      <td className="overflow-hidden pl-1.5 @max-lg:invisible">
        {status === 'offline' ? <span className="text-small text-passive">–</span> : <SessionCounts sessions={host.sessions} />}
      </td>
      <td>
        <span className="flex justify-center">
          <HostActionsMenu listing={host} onNewProject={onNewProject} onRemove={onRemove} />
        </span>
      </td>
    </tr>
  );
}
