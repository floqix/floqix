// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// the events that the event bus of one host has received, the local machine's too, as its host
// server last listed them, which the page still has while the host can't be reached.
//
// A host server from before it stored the events can't list any, so its host has none until
// it's updated.
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { BusEvents } from './busEvents.main.ts';

export class HostBusEvents extends BusEvents {
  // How long the page waits for a host to answer, in ms, and for the local machine's, whose host
  // server may have to start first.
  private static readonly ANSWER_MS = 3_000;
  private static readonly START_MS = 10_000;

  readonly busId: string;
  private readonly client: HostClient;
  // Why the host couldn't list them, the last time it was asked.
  private failure: string | undefined;
  // The request that the host hasn't answered yet, while there is one.
  private asking: Promise<void> | undefined;

  // The events of the host that client is the app's client of, none until it's asked for them (see
  // refresh).
  constructor(client: HostClient) {
    super();
    this.busId = String(client.host.id);
    this.client = client;
  }

  // Why there's no newer list, in a sentence, or undefined when there's nothing wrong but that
  // the app can't reach a container or an SSH host, which other pages say. The local machine is
  // always there, so when nothing answers there, that's the app's own fault.
  problem() {
    const { host } = this.client;
    if (this.failure !== undefined) return `Couldn't read the events on ${host.name}: ${this.failure}`;
    if (this.client.isLocal() && this.client.status() !== 'connected') return `Couldn't read the events on ${host.name}, as Floqix's host server isn't running there.`;
    return undefined;
  }

  // Has the host list its newest events, up to limit of them, and resolves once it has, or once
  // it has had long enough. A host that hasn't answered the last time yet isn't asked again,
  // nor waited for.
  async refresh(limit: number) {
    if (this.asking) return;
    this.asking = this.ask(limit).finally(() => (this.asking = undefined));
    await Promise.race([this.asking, HostBusEvents.after(this.client.isLocal() ? HostBusEvents.START_MS : HostBusEvents.ANSWER_MS)]);
  }

  // Resolves after ms, without keeping the app from quitting until then.
  private static after(ms: number) {
    return new Promise<void>((resolve) => void setTimeout(resolve, ms).unref());
  }

  private async ask(limit: number) {
    try {
      this.keep(await this.client.busEvents(limit, this.list()?.revision));
      this.failure = undefined;
    } catch (error) {
      this.failure = this.client.status() === 'connected' ? String(error instanceof Error ? error.message : error) : undefined;
    }
  }
}
