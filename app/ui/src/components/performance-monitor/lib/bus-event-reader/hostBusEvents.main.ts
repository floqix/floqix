// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// the events that the event bus of one host has received, the local machine's too, as its host
// server last listed them (see BusEventStore in app/host/src/busEventStore.ts). The app keeps
// that list, so the page still has it while the host can't be reached.
//
// A host server from before it stored the events can't list any, so its host has none until
// it's updated.
import { setTimeout as sleep } from 'node:timers/promises';
import type { BusEventList } from '../../../../../../host/src/interfaces/BusEventList.ts';
import type { HostConnection } from '../../../../lib/host-connection/hostConnection.main.ts';
import { HostServerConnection } from '../../../../lib/hostServerConnection.main.ts';

export class HostBusEvents {
  // How long the page waits for a host to answer, in ms, and for the local machine's, whose host
  // server may have to start first.
  private static readonly ANSWER_MS = 3_000;
  private static readonly START_MS = 10_000;

  private readonly connection: HostConnection;
  private last: BusEventList | undefined;
  // Why the host couldn't list them, the last time it was asked.
  private failure: string | undefined;
  // The request that the host hasn't answered yet, while there is one.
  private asking: Promise<void> | undefined;

  // The events of the host that connection reaches, none until it's asked for them (see refresh).
  constructor(connection: HostConnection) {
    this.connection = connection;
  }

  // The ID of the host.
  get hostId() {
    return this.connection.host.id;
  }

  // The list as the host last gave it, or undefined until it has.
  list() {
    return this.last;
  }

  // Why there's no newer list, in a sentence, or undefined when there's nothing wrong but that
  // the app can't reach a container or an SSH host, which other pages say. The local machine is
  // always there, so when nothing answers there, that's the app's own fault.
  problem() {
    const { host } = this.connection;
    if (this.failure !== undefined) return `Couldn't read the events on ${host.name}: ${this.failure}`;
    if (this.connection.isLocal() && this.connection.status() !== 'connected') return `Couldn't read the events on ${host.name}, as Floqix's host server isn't running there.`;
    return undefined;
  }

  // Has the host list its newest events, up to limit of them, and resolves once it has, or once
  // it has had long enough. A host that hasn't answered the last time yet isn't asked again,
  // nor waited for.
  async refresh(limit: number) {
    if (this.asking) return;
    this.asking = this.ask(limit).finally(() => (this.asking = undefined));
    await Promise.race([this.asking, sleep(this.connection.isLocal() ? HostBusEvents.START_MS : HostBusEvents.ANSWER_MS, undefined, { ref: false })]);
  }

  private async ask(limit: number) {
    if (this.connection.isLocal()) await this.connection.untilConnected();
    try {
      const { list } = await this.connection.request('busEvents', { limit, seen: this.last?.revision });
      this.last = list ?? this.last;
      this.failure = undefined;
    } catch (error) {
      this.failure = this.connection.status() === 'connected' && !HostServerConnection.lacksMethod(error) ? String(error instanceof Error ? error.message : error) : undefined;
    }
  }
}
