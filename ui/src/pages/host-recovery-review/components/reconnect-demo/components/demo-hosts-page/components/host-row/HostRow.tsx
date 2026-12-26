import { useRef, useState } from 'react';
import { Box, Servers } from '@mynaui/icons-react';
import { SessionCounts } from '@/components/hosts-page/components/SessionCounts';
import type { DemoHost } from '../../../../../../lib/DemoHost';
import type { DemoServers } from '../../../../../../lib/demoServers';
import { NameCell } from '../NameCell';
import { StatusCell } from '../StatusCell';
import { HostMenu } from './components/HostMenu';
import { ReconnectDialog } from './components/reconnect-dialog/ReconnectDialog';

// A container's or an SSH host's row, as the Hosts page has it (see HostTableRow), whose
// Reconnect opens the dialog it was added with (ReconnectDialog). Once that has connected to it,
// onReached is told. The row takes the focus when the dialog closes and the button has gone.
interface HostRowProps {
  host: DemoHost;
  servers: DemoServers;
  works: boolean;
  onReached: () => void;
}

export function HostRow({ host, servers, works, onReached }: HostRowProps) {
  const [reconnecting, setReconnecting] = useState(false);
  const rowRef = useRef<HTMLTableRowElement>(null);
  const Icon = host.kind === 'ssh-host' ? Servers : Box;

  function handleReconnect() {
    setReconnecting(true);
  }

  function handleOpenChange(open: boolean) {
    setReconnecting(open);
  }

  return (
    <tr ref={rowRef} tabIndex={-1} aria-label={host.name} className="h-13 border-b border-divider outline-none hover:bg-interactive-hover">
      <NameCell icon={<Icon size={16} aria-hidden="true" />} name={host.name} where={host.where} />
      <td className="pl-1.5">
        <StatusCell name={host.name} works={works} onReconnect={handleReconnect} />
        {reconnecting && <ReconnectDialog host={host} servers={servers} returnFocusTo={rowRef} onReached={onReached} onOpenChange={handleOpenChange} />}
      </td>
      <td className="overflow-hidden pl-1.5 text-small text-muted-foreground tabular-nums @max-md:invisible">1.6.7</td>
      <td className="overflow-hidden pl-1.5 @max-lg:invisible">
        {works ? <SessionCounts sessions={host.sessions} /> : <span className="text-small text-passive">–</span>}
      </td>
      <td>
        <span className="flex justify-center">
          <HostMenu name={host.name} noun={host.kind === 'ssh-host' ? 'host' : 'container'} />
        </span>
      </td>
    </tr>
  );
}
