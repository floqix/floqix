// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// the events that one event bus has received, the app's own (see AppBusEvents) or a host's (see
// HostBusEvents), as its event store last listed them (see BusEventStore in
// app/host/src/bus-event-store/busEventStore.ts). The app keeps that list, so the page still
// has it while the store can't be asked for a newer one.
import type { BusEventList } from '../../../../../../host/src/protocol/interfaces/BusEventList.ts';

export abstract class BusEvents {
  // Tells the bus from every other, and with their IDs in its store, its events from theirs.
  abstract readonly busId: string;

  private last?: BusEventList;

  // Reads the newest events again, up to limit of them, and resolves once the list has them, or
  // once it's clear that it can't. With reconnects, the app first tries again to reach the host
  // that the bus is on, if it's offline.
  abstract refresh(limit: number, reconnects: boolean): Promise<void>;

  // Why there's no newer list, in a sentence, or none when nothing is wrong, or only that the app
  // couldn't reach the host (see unreached).
  abstract problems(): string[];

  // The name of the container or SSH host that the bus is on, when the app couldn't reach it for a
  // newer list, or none.
  unreached(): string[] {
    return [];
  }

  // The list as last read, or undefined until it has been.
  list() {
    return this.last;
  }

  // Keeps newer, the list as the store now has it, unless the store had none newer.
  protected keep(newer?: BusEventList) {
    this.last = newer ?? this.last;
  }

  // The sentence that says why the events in a place (where) couldn't be read, in the words of
  // what kept them from it (why), which may end in a full stop of their own.
  protected static couldntRead(where: string, why: string) {
    return `Couldn't read the events on ${where}: ${why.replace(/\.$/, '')}.`;
  }
}
