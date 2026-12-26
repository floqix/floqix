import type { ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import type { DemoHost } from '../../../lib/demoHost';
import { DemoSessionList } from '../../../lib/demoSessionList';
import type { DemoSession } from '../../../lib/interfaces/DemoSession';

// The demo's sidebar: under Projects, the host's row while something is wrong there (hostRow),
// as the app has one over a host's projects while it can't reach it, the project on it with its
// sessions, and the Hosts row. A click opens a session (onOpen) or the Hosts page (onOpenHosts).
interface DemoSidebarProps {
  host: DemoHost;
  openId: number | null;
  hostRow?: ReactNode;
  onOpen: (id: number) => void;
  onOpenHosts: () => void;
}

export function DemoSidebar({ host, openId, hostRow, onOpen, onOpenHosts }: DemoSidebarProps) {
  const { name } = host.words;

  function handleOpenHosts() {
    onOpenHosts();
  }

  return (
    <nav aria-label="Sidebar" className="flex w-56 shrink-0 flex-col gap-px bg-sidebar p-2 max-[620px]:w-full">
      <p className="px-2.5 py-1 text-label font-medium text-muted-foreground">Projects</p>
      {hostRow}
      <p className="flex h-8 items-center gap-2 pr-1 pl-2.5 text-label font-medium text-muted-foreground">
        <CollapseChevron open />
        <span className="min-w-0 flex-1 truncate">web-shop</span>
        <span className="inline-flex h-4 max-w-1/2 min-w-0 shrink items-center overflow-hidden rounded-full border border-border px-1.5 text-micro font-medium whitespace-nowrap text-foreground">
          <span className="truncate">{name}</span>
        </span>
      </p>
      <div className="ml-3.5 flex flex-col">
        {host
          .sessions()
          .all()
          .map((session) => (
            <SessionRow key={session.id} session={session} selected={session.id === openId} onOpen={() => onOpen(session.id)} />
          ))}
      </div>
      <button
        type="button"
        aria-current={openId === null ? 'page' : undefined}
        onClick={handleOpenHosts}
        className={[
          'mt-2 flex h-8 shrink-0 cursor-pointer items-center rounded-lg px-2.5 text-left text-label font-medium outline-none',
          openId === null ? 'bg-interactive-active text-foreground' : 'text-muted-foreground hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover',
        ].join(' ')}
      >
        Hosts
      </button>
    </nav>
  );
}

// A session's row, as the sidebar draws one (see SidebarTab): what Claude is doing in it, and
// its title, bold while it's unread.
interface SessionRowProps {
  session: DemoSession;
  selected: boolean;
  onOpen: () => void;
}

function SessionRow({ session, selected, onOpen }: SessionRowProps) {
  const { state } = DemoSessionList.turnOf(session);
  const indicator = state === 'working' ? 'working' : state === 'stopped' ? 'failed' : session.unread ? 'unread' : 'read';

  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-current={selected || undefined}
      onClick={handleClick}
      className={[
        'flex h-8 w-full shrink-0 cursor-pointer items-center gap-1.5 rounded-lg pr-2.5 pl-1.5 text-left text-label outline-none',
        selected ? 'bg-interactive-active text-foreground' : 'text-muted-foreground hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover',
      ].join(' ')}
    >
      <StatusIndicator state={indicator} />
      <span className={`min-w-0 flex-1 truncate ${session.unread ? 'font-semibold text-foreground' : ''}`}>{session.title}</span>
    </button>
  );
}
