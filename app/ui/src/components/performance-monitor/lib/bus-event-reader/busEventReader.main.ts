// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// reads the events that every event bus has received, the app's own and that of each of its hosts,
// the local machine's too, as the one list that the Performance page shows (see BusEventsReading).
// It has each list its own (see AppBusEvents and HostBusEvents), and puts them together.
import type { BusEventStore } from '../../../../../../host/src/busEventStore.ts';
import type { BusEventListing } from '../../../../lib/interfaces/BusEventListing.ts';
import type { BusEventsReading } from '../../../../lib/interfaces/BusEventsReading.ts';
import type { HostConnection } from '../../../../lib/host-connection/hostConnection.main.ts';
import { AppBusEvents } from './appBusEvents.main.ts';
import type { BusEvents } from './busEvents.main.ts';
import { HostBusEvents } from './hostBusEvents.main.ts';

export class BusEventReader {
  // The events of the app's own bus.
  private readonly app: AppBusEvents;
  private readonly connections: () => HostConnection[];
  // The events of each host, by the app's connection to it, which goes once the app no longer
  // has the host.
  private readonly hosts = new WeakMap<HostConnection, HostBusEvents>();

  // Reads those that the store of the app's own bus has (appStore), and those of the hosts that
  // connections gives, the app's connection to each.
  constructor(appStore: BusEventStore, connections: () => HostConnection[]) {
    this.app = new AppBusEvents(appStore);
    this.connections = connections;
  }

  // The newest events, up to limit of them, or null when that's the reading whose revision the
  // page has seen (seen). A host that can't answer has those it last listed.
  async read(limit: number, seen?: string): Promise<BusEventsReading | null> {
    const buses = [this.app, ...this.connections().map((connection) => this.eventsOf(connection))];
    await Promise.all(buses.map((bus) => bus.refresh(limit)));
    const problem = buses.map((bus) => bus.problem()).find((each) => each !== undefined);
    const revision = [problem, limit, ...buses.map((bus) => `${bus.busId}:${bus.list()?.revision}`)].join(' ');
    if (revision === seen) return null;
    return {
      events: buses.flatMap(BusEventReader.listingsOf).sort(BusEventReader.inOrder).slice(0, limit),
      count: buses.reduce((sum, bus) => sum + (bus.list()?.count ?? 0), 0),
      onBus: buses.reduce((sum, bus) => sum + (bus.list()?.onBus ?? 0), 0),
      problem,
      revision,
    };
  }

  private eventsOf(connection: HostConnection) {
    const events = this.hosts.get(connection) ?? new HostBusEvents(connection);
    this.hosts.set(connection, events);
    return events;
  }

  // The events that bus last listed, with IDs that tell them from every other bus's.
  private static listingsOf(bus: BusEvents): BusEventListing[] {
    return (bus.list()?.events ?? []).map((event) => ({ ...event, id: `${bus.busId}-${event.id}` }));
  }

  // Sorts the events still on a bus before the rest, and each the newest first.
  private static inOrder(a: BusEventListing, b: BusEventListing) {
    return Number(b.onBus) - Number(a.onBus) || b.receivedAt - a.receivedAt;
  }
}
