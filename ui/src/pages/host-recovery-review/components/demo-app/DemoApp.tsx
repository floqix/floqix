import { useEffect, useState, type ReactNode } from 'react';
import type { DemoHost } from '../../lib/demoHost';
import type { DemoTurn } from '../../lib/interfaces/DemoTurn';
import { DemoChat } from './components/DemoChat';
import { DemoHostsPage } from './components/DemoHostsPage';
import { DemoSidebar } from './components/DemoSidebar';

// A small Floqix with the host that failed (host): the sidebar, with the project on it and its
// sessions, and beside it, or under it where there's no room, the chat of the session you open
// or the Hosts page. An option draws its own part of each: the host's row in the sidebar while
// something is wrong (hostRow), a banner across every chat there (banner), what a stopped turn
// ends with (endingOf), and on the Hosts page, what's beside the host's status (statusFix), the
// rows it adds to the host's ⋮ (menuRows) and a line under the table (hostsNote).
//
// Its frame holds what only a screen reader reads, such as a step's state, which would otherwise
// lie outside it and have the page scroll past its end.
interface DemoAppProps {
  host: DemoHost;
  hostRow?: ReactNode;
  banner?: ReactNode;
  endingOf: (turn: DemoTurn, sessionId: number) => ReactNode;
  statusFix?: ReactNode;
  menuRows?: ReactNode;
  hostsNote?: ReactNode;
}

export function DemoApp({ host, hostRow, banner, endingOf, statusFix, menuRows, hostsNote }: DemoAppProps) {
  // The ID of the session that's open, or null while the Hosts page is.
  const [openId, setOpenId] = useState<number | null>(1);
  const sessions = host.sessions().all();
  const open = sessions.find((session) => session.id === openId);
  const unread = open?.unread ?? false;

  useEffect(() => {
    if (openId !== null && unread) host.markRead(openId);
  }, [host, openId, unread]);

  function handleOpenHosts() {
    setOpenId(null);
  }

  return (
    <div className="relative flex flex-wrap overflow-hidden rounded-lg border border-border bg-background">
      <DemoSidebar host={host} openId={openId} hostRow={hostRow} onOpen={setOpenId} onOpenHosts={handleOpenHosts} />
      {open ? (
        <DemoChat
          key={open.id}
          session={open}
          banner={banner}
          offlineName={host.isOffline() ? host.words.name : undefined}
          endingOf={(turn) => endingOf(turn, open.id)}
          onSend={(text) => host.send(open.id, text)}
        />
      ) : (
        <DemoHostsPage host={host} statusFix={statusFix} menuRows={menuRows} note={hostsNote} />
      )}
    </div>
  );
}
