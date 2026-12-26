import type { ReactNode } from 'react';
import { Box, Servers } from '@mynaui/icons-react';
import { SessionCounts } from '@/components/hosts-page/components/SessionCounts';
import { DemoHost } from '../../../../lib/demo-host/demoHost';
import { KeptFocus } from '../../../../lib/keptFocus';
import { NameCell } from '../NameCell';
import { HostMenu } from './components/HostMenu';
import { UnfoldedLine } from './components/UnfoldedLine';

// A container's or an SSH host's row, as the Hosts page has it (see HostTableRow), with the
// option's own Status (status). Where the option says in the table what came of a press
// (unfolds), the row has a second one under it for as long as there's something to say. The row
// takes the focus when the button that had it goes.
interface HostRowProps {
  host: DemoHost;
  status: ReactNode;
  unfolds: boolean;
  open: boolean;
  onToggle?: () => void;
}

export function HostRow({ host, status, unfolds, open, onToggle }: HostRowProps) {
  const focus = KeptFocus.useKeptFocus<HTMLTableSectionElement, HTMLTableRowElement>();
  const { name, where, noun } = host.words;
  const Icon = noun === 'host' ? Servers : Box;

  return (
    <tbody ref={focus.region} className={`border-b border-divider ${open ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
      <tr ref={focus.fallback} tabIndex={-1} aria-label={name} className="h-13 outline-none">
        <NameCell icon={<Icon size={16} aria-hidden="true" />} name={name} where={where} open={open} onToggle={onToggle} />
        <td className="pl-1.5">{status}</td>
        <td className="overflow-hidden pl-1.5 text-small text-muted-foreground tabular-nums @max-md:invisible">{DemoHost.SERVER_VERSION}</td>
        <td className="overflow-hidden pl-1.5 @max-lg:invisible">
          {host.isOffline() ? <span className="text-small text-passive">–</span> : <SessionCounts sessions={host.sessions().tabs()} />}
        </td>
        <td>
          <span className="flex justify-center">
            <HostMenu name={name} noun={noun} />
          </span>
        </td>
      </tr>
      {unfolds && (host.explains() || host.notice()) && (
        <tr>
          <td colSpan={5} className="px-1.5 pb-2.5">
            <UnfoldedLine host={host} />
          </td>
        </tr>
      )}
    </tbody>
  );
}
