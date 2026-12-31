// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// reads the events that every event bus has received, the app's own and that of each of its hosts,
// the local machine's too, as the one list that the Performance page shows (see BusEventsReading).
// It has each list its own (see AppBusEvents and HostBusEvents), and puts them together.
import type { BusEventStore } from '../../../../../../host/src/bus-event-store/busEventStore.ts';
import type { BusEventListing } from '../../../../lib/interfaces/BusEventListing.ts';
import type { BusEventsRequest } from '../../../../lib/interfaces/BusEventsRequest.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { BusEventOrder } from '../busEventOrder.ts';
import { AppBusEvents } from './appBusEvents.main.ts';
import type { BusEvents } from './busEvents.main.ts';
import { HostBusEvents } from './hostBusEvents.main.ts';

export class BusEventReader {
  private static readonly NAMES = new Intl.ListFormat('en', { type: 'conjunction' });

  // The events of the app's own bus.
  private readonly app: AppBusEvents;
  private readonly clients: () => HostClient[];
  // The events of each host, by the app's client of it, which goes once the app no longer has
  // the host.
  private readonly hosts = new WeakMap<HostClient, HostBusEvents>();

  // Reads those that the store of the app's own bus has (appStore), and those of the hosts that
  // clients gives, the app's client of each.
  constructor(appStore: BusEventStore, clients: () => HostClient[]) {
    this.app = new AppBusEvents(appStore);
    this.clients = clients;
  }

  // The newest events, as the page asks for them, or null when it has that reading already (see
  // BusEventsRequest). A host that can't answer has those it last listed.
  async read({ limit, seen, reconnects = false }: BusEventsRequest) {
    const buses = [this.app, ...this.clients().map((client) => this.eventsOf(client))];
    await Promise.all(buses.map((bus) => bus.refresh(limit, reconnects)));
    const problem = BusEventReader.problemOf(buses);
    const revision = [problem, limit, ...buses.map((bus) => `${bus.busId}:${bus.list()?.revision}`)].join(' ');
    if (revision === seen) return null;
    return {
      events: buses.flatMap(BusEventReader.listingsOf).sort(BusEventOrder.compare).slice(0, limit),
      count: buses.reduce((sum, bus) => sum + (bus.list()?.count ?? 0), 0),
      onBus: buses.reduce((sum, bus) => sum + (bus.list()?.onBus ?? 0), 0),
      problem,
      revision,
    };
  }

  private eventsOf(client: HostClient) {
    const events = this.hosts.get(client) ?? new HostBusEvents(client);
    this.hosts.set(client, events);
    return events;
  }

  // Why some events of buses may be missing, in a sentence or more, or undefined when none are.
  private static problemOf(buses: BusEvents[]) {
    const unreached = buses.flatMap((bus) => bus.unreached());
    const problems = buses.flatMap((bus) => bus.problems());
    if (unreached.length > 0) problems.unshift(`Couldn't reach ${BusEventReader.NAMES.format(unreached)}.`);
    return problems.length > 0 ? problems.join(' ') : undefined;
  }

  // The events that bus last listed, with IDs that tell them from every other bus's.
  private static listingsOf(bus: BusEvents): BusEventListing[] {
    return (bus.list()?.events ?? []).map((event) => ({ ...event, id: `${bus.busId}-${event.id}` }));
  }
}
