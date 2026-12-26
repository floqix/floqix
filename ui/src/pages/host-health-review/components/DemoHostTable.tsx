import { Box, Monitor, Servers } from '@mynaui/icons-react';
import { SessionCounts } from '@/components/hosts-page/components/SessionCounts';
import { HealthWords, type HealthState } from '../lib/healthWords';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import { DemoStatusCell } from './DemoStatusCell';
import { PartCell } from './PartCell';

// The icon of each kind, as the Hosts page has them.
const ICONS = { local: Monitor, container: Box, ssh: Servers };

// The states in which the app can't tell what Claude is doing on a host.
const UNREACHED: HealthState[] = ['offline', 'connecting', 'not-responding'];

// A column of the parts (byPart), which goes in a narrow table, and Status, which takes its
// place there. Kept whole for Tailwind to find.
const PART = 'overflow-hidden pl-1.5 @max-lg:invisible';
const NARROW_STATUS = 'invisible overflow-hidden pl-1.5 @max-lg:visible';

// The Hosts page's table in a demo, as the page has it, a row to each host (hosts; see
// HostTableRow), with how each is doing (stateOf): in Status, or in option C (byPart), in a column for each
// part of the host, in place of Status and Version. A table too narrow for those has Status
// after all. A click on a name opens the host's panel (open, onToggle), and the button after
// a status puts right what's wrong (onFix).
interface DemoHostTableProps {
  hosts: DemoHost[];
  byPart: boolean;
  stateOf: (host: DemoHost) => HealthState;
  open: string | null;
  onToggle: (host: DemoHost) => void;
  onFix: (host: DemoHost) => void;
}

export function DemoHostTable({ hosts, byPart, stateOf, open, onToggle, onFix }: DemoHostTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <colgroup>
        <col />
        {byPart && (
          <>
            <col className="w-28 @max-lg:w-0" />
            <col className="w-28 @max-lg:w-0" />
            <col className="w-44 @max-lg:w-0" />
          </>
        )}
        <col className={byPart ? 'w-0 @max-lg:w-44' : 'w-44'} />
        {!byPart && <col className="w-28 @max-md:w-0" />}
        <col className="w-24 @max-lg:w-0" />
      </colgroup>
      <thead>
        <tr className="h-9 border-b border-border text-small text-muted-foreground">
          <th className="pl-1.5 font-normal">Name</th>
          {byPart && (
            <>
              <th className={`${PART} font-normal`}>Host server</th>
              <th className={`${PART} font-normal`}>Claude Code</th>
              <th className={`${PART} font-normal`}>Sign-in</th>
            </>
          )}
          <th className={`font-normal ${byPart ? NARROW_STATUS : 'pl-1.5'}`}>Status</th>
          {!byPart && <th className="overflow-hidden pl-1.5 font-normal @max-md:invisible">Version</th>}
          <th className="overflow-hidden pl-1.5 font-normal @max-lg:invisible">Sessions</th>
        </tr>
      </thead>
      <tbody>
        {hosts.map((host) => {
          const Icon = ICONS[host.kind];
          const state = stateOf(host);
          return (
            <tr key={host.key} className={`h-13 border-b border-divider ${open === host.key ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
              <td className="pr-3 pl-1.5">
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                  <span className="flex min-w-0 flex-col items-start">
                    <button
                      type="button"
                      data-host={host.key}
                      aria-expanded={open === host.key}
                      onClick={() => onToggle(host)}
                      className="max-w-full cursor-pointer truncate text-left text-control font-medium text-foreground decoration-link-underline underline-offset-2 outline-none hover:underline focus-visible:underline"
                    >
                      {host.name}
                    </button>
                    <span className="max-w-full truncate text-caption text-muted-foreground">{host.where}</span>
                  </span>
                </span>
              </td>
              {byPart &&
                HealthWords.partsOf(host, state).map((part, index) => (
                  <td key={index} className={PART}>
                    <PartCell name={host.name} part={part} onFix={() => onFix(host)} />
                  </td>
                ))}
              <td className={byPart ? NARROW_STATUS : 'pl-1.5'}>
                <DemoStatusCell name={host.name} state={state} onFix={() => onFix(host)} />
              </td>
              {!byPart && (
                <td className="overflow-hidden pl-1.5 text-small text-muted-foreground tabular-nums @max-md:invisible">{host.version ?? '–'}</td>
              )}
              <td className="overflow-hidden pl-1.5 @max-lg:invisible">
                {UNREACHED.includes(state) ? <span className="text-small text-passive">–</span> : <SessionCounts sessions={host.sessions} />}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
