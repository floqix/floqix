// Whether the app can reach each host (see Host in bridge.ts), for the sidebar and the
// chats, which both show it. The main process keeps a connection to each host (see
// HostClients in hostClients.main.ts), and says how each one is, then each time
// that changes, which this keeps for the page. Retry has the main process try a host
// again now (retry). A host that Add a host or Reconnect has just reached counts as connected
// while the main process makes its connection (reached), so its row doesn't show it offline
// for the moment that takes.
//
// One HostStatuses keeps it for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it
// (HostStatuses.Context), and a component that shows a host's status gets it with
// HostStatuses.useHostStatuses.
import { useContext } from 'react';
import type { Host } from '../lib/bridge';
import { ChangeNotifier } from '../lib/changeNotifier';
import { ServiceContext } from '../lib/serviceContext';

export class HostStatuses {
  // Hands the one HostStatuses down from renderer.tsx to every part of the page. It holds
  // nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<HostStatuses>();

  // Each host's status as the main process last said, by the host's ID.
  private readonly statuses = new Map<number, string>();
  // The hosts Add a host or Reconnect has just reached, which count as connected until the
  // main process has tried to reach them.
  private readonly justReached = new Set<number>();
  private readonly changes = new ChangeNotifier();

  // Follows what the main process says of each host, from the moment the page loads.
  constructor() {
    window.hosts.onStatus(this.take);
    void window.hosts.statuses().then((statuses) => {
      for (const [id, status] of statuses) this.statuses.set(id, status);
      this.changes.notify();
    });
  }

  // The HostStatuses that renderer.tsx made, for a component that shows whether the app
  // can reach a host, which draws again each time a host's status changes.
  static useHostStatuses(): HostStatuses {
    const statuses = useContext(HostStatuses.Context);
    if (!statuses) throw new Error('useHostStatuses found no HostStatuses.Context above it (see renderer.tsx).');
    ChangeNotifier.useChanges(statuses.changes);
    return statuses;
  }

  // Whether host is an SSH host that was never set up: one added before the app could set
  // one up (see Host), which it has no way to reach until it's added again.
  static neverSetUp(host: Host): boolean {
    return host.linux !== undefined && host.reach === undefined;
  }

  // Whether the app can reach the host with the ID id: 'connected' while it can; 'connecting'
  // while it tries because you asked, as with Retry; and 'offline' otherwise.
  statusOf(id: number) {
    if (this.justReached.has(id)) return 'connected';
    return this.statuses.get(id) ?? 'offline';
  }

  // Add a host or Reconnect has just reached the host with the ID id, which the main process
  // is asked to connect to now. It counts as connected until that attempt ends, however it
  // ends.
  reached(id: number) {
    this.justReached.add(id);
    this.changes.notify();
    void window.hosts.connect(id);
  }

  // Tries to reach the host with the ID id again now, as Retry asks.
  retry(id: number) {
    void window.hosts.connect(id);
  }

  // What the main process says of the host with the ID id: its status now. A try that
  // ends ends what reaching it stood in for (see reached).
  private readonly take = (id: number, status: string) => {
    this.statuses.set(id, status);
    if (status !== 'connecting') this.justReached.delete(id);
    this.changes.notify();
  };
}
