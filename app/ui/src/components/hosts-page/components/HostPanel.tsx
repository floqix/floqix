import { useRef, type RefObject } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SidePanel, SidePanelSection } from '@/components/common/SidePanel';
import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import type { Tab } from '@/lib/bridge';
import { ConcurrencyLimitWords } from '@/lib/concurrencyLimitWords';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import { SessionStates } from '@/lib/sessionStates';
import { SessionWords } from '@/lib/sessionWords';
import { HostStatuses } from '@/services/hostStatuses';
import type { HostListing } from '../lib/HostListing';
import { HostStatusCell } from './HostStatusCell';

// The panel beside the Hosts page's table, for the host whose name you clicked (listing): its
// status, with Reconnect while it's offline (onReconnect); its sessions, each with its
// indicator, its project and what Claude is doing in it, or where it is in line
// (positionInLineOf), which a click opens (onOpenSession); and its projects, with New project
// to start another (onNewProject), but on a host that was never set up, where one couldn't
// run. While the app can't reach the host, it says that this is as the app last had it.
// onReconnect takes New project's button, which has the focus once the host is reconnected
// and Reconnect has gone. Where the page hasn't room for both, it covers the table (covering;
// see SidePanel).
interface HostPanelProps {
  listing: HostListing;
  covering: boolean;
  positionInLineOf: (tab: Tab) => PositionInLine | undefined;
  onOpenSession: (id: number) => void;
  onNewProject: () => void;
  onReconnect: (returnFocusTo: RefObject<HTMLElement | null>) => void;
  onClose: () => void;
}

export function HostPanel({ listing, covering, positionInLineOf, onOpenSession, onNewProject, onReconnect, onClose }: HostPanelProps) {
  const statuses = HostStatuses.useHostStatuses();
  const newProjectRef = useRef<HTMLButtonElement>(null);
  const { host, name, where, kind, status, projects, sessions } = listing;
  const reached = !host || statuses.statusOf(host.id) === 'connected';

  function handleNewProject() {
    onNewProject();
  }

  function handleReconnect() {
    onReconnect(newProjectRef);
  }

  return (
    <SidePanel
      title={name}
      subtitle={where}
      storageKey="host-panel-width"
      covering={covering}
      onClose={onClose}
      actions={
        (!host || !HostStatuses.neverSetUp(host)) && (
          <button ref={newProjectRef} type="button" onClick={handleNewProject} className={PageButtons.SECONDARY_SM}>
            New project
          </button>
        )
      }
    >
      <SidePanelSection title="Status">
        <HostStatusCell name={name} status={status} onReconnect={handleReconnect} />
        {status === 'offline' && (
          <p className="text-small text-muted-foreground">
            Claude can't work {kind === 'ssh' ? 'on this host' : 'in this container'} until it's reconnected.
            {!reached && " What's below is as the app last had it."}
          </p>
        )}
      </SidePanelSection>
      <SidePanelSection title="Sessions">
        {sessions.length === 0 ? (
          <p className="text-control text-muted-foreground">None yet.</p>
        ) : (
          <ul className="-mx-1.5 flex flex-col">
            {sessions.map((session) => (
              <li key={session.id}>
                <SessionRow
                  session={session}
                  project={projects.find((project) => project.id === session.projectId)?.name}
                  inLine={positionInLineOf(session)}
                  onOpen={() => onOpenSession(session.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </SidePanelSection>
      <SidePanelSection title="Projects">
        {projects.length === 0 ? (
          <p className="text-control text-muted-foreground">None yet.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {projects.map((project) => (
              <li key={project.id} title={project.path} className="truncate text-control text-foreground">
                {project.name}
              </li>
            ))}
          </ul>
        )}
      </SidePanelSection>
    </SidePanel>
  );
}

// A session in the panel (session), as a button that opens it (onOpen): its indicator, its
// name, its project's name, if it's in one, and at its end what Claude is doing in it, or
// where it is in line (inLine).
//
// Its look: a 32px row of 13px near-black text, tinted 4% as you point at it, with the
// project in 12px light grey and the state in 12px grey. The name is truncated first.
interface SessionRowProps {
  session: Tab;
  project: string | undefined;
  inLine: PositionInLine | undefined;
  onOpen: () => void;
}

function SessionRow({ session, project, inLine, onOpen }: SessionRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex h-8 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-left text-control text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <StatusIndicator state={SessionStates.of(session)} positionInLine={inLine} />
      <span className="min-w-0 truncate">{session.title}</span>
      {project && <span className="max-w-24 shrink-0 truncate text-small text-passive">{project}</span>}
      <span className="ml-auto shrink-0 text-small text-muted-foreground">
        {inLine ? ConcurrencyLimitWords.position(inLine.position) : SessionWords.of(session)}
      </span>
    </button>
  );
}
