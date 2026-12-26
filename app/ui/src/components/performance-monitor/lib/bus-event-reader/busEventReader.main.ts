// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// reads the events that the event buses of the app's hosts have received, the local machine's
// too, as the one list that the Performance page shows (see BusEventsReading). It has each host
// list its own (see HostBusEvents), and puts them together.
import type { BusEventListing } from '../../../../lib/interfaces/BusEventListing.ts';
import type { BusEventsReading } from '../../../../lib/interfaces/BusEventsReading.ts';
import type { HostConnection } from '../../../../lib/host-connection/hostConnection.main.ts';
import { HostBusEvents } from './hostBusEvents.main.ts';

export class BusEventReader {
  private readonly connections: () => HostConnection[];
  // The events of each host, by the app's connection to it, which goes once the app no longer
  // has the host.
  private readonly hosts = new WeakMap<HostConnection, HostBusEvents>();

  // Reads those of the hosts that connections gives, the app's connection to each.
  constructor(connections: () => HostConnection[]) {
    this.connections = connections;
  }

  // The newest events, up to limit of them, or null when that's the reading whose revision the
  // page has seen (seen). A host that can't answer has those it last listed.
  async read(limit: number, seen?: string): Promise<BusEventsReading | null> {
    const hosts = this.connections().map((connection) => this.eventsOf(connection));
    await Promise.all(hosts.map((host) => host.refresh(limit)));
    const problem = hosts.map((host) => host.problem()).find((each) => each !== undefined);
    const revision = [problem, limit, ...hosts.map((host) => `${host.hostId}:${host.list()?.revision}`)].join(' ');
    if (revision === seen) return null;
    return {
      events: hosts.flatMap(BusEventReader.listingsOf).sort(BusEventReader.inOrder).slice(0, limit),
      count: hosts.reduce((sum, host) => sum + (host.list()?.count ?? 0), 0),
      onBus: hosts.reduce((sum, host) => sum + (host.list()?.onBus ?? 0), 0),
      problem,
      revision,
    };
  }

  private eventsOf(connection: HostConnection) {
    const events = this.hosts.get(connection) ?? new HostBusEvents(connection);
    this.hosts.set(connection, events);
    return events;
  }

  // The events that host last listed, with IDs that tell them from every other host's.
  private static listingsOf(host: HostBusEvents): BusEventListing[] {
    return (host.list()?.events ?? []).map((event) => ({ ...event, id: `${host.hostId}-${event.id}` }));
  }

  // Sorts the events still on a bus before the rest, and each the newest first.
  private static inOrder(a: BusEventListing, b: BusEventListing) {
    return Number(b.onBus) - Number(a.onBus) || b.receivedAt - a.receivedAt;
  }
}
