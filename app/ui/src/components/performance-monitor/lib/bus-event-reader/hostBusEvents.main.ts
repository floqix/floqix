// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// the events that the event bus of one host has received, the local machine's too, as its host
// server last listed them, which the page still has while the host can't be reached.
//
// A host server from before it stored the events can't list any, so its host has none until
// it's updated.
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import { BusEvents } from './busEvents.main.ts';

export class HostBusEvents extends BusEvents {
  // How long a host has to list them, in ms, along with how long the app takes to reach it, and
  // how long the local machine has, whose host server may have to start first.
  private static readonly ANSWER_MS = 3_000;
  private static readonly START_MS = 10_000;

  readonly busId: string;
  private readonly client: HostClient;
  // Whether the host has answered since it was last asked, and why it couldn't list them, when it
  // said so.
  private answered = true;
  private failure?: string;

  // The events of the host that client is the app's client of, none until it's asked for them (see
  // refresh).
  constructor(client: HostClient) {
    super();
    this.busId = String(client.host.id);
    this.client = client;
  }

  // The local machine is always there, so when nothing answers on it, that's the app's own host
  // server, which the page says in other words than of a host that the app couldn't reach.
  problems() {
    const { name } = this.client.host;
    if (!this.answered) return this.client.isLocal() ? [BusEvents.couldntRead(name, "Floqix's host server there didn't answer")] : [];
    return this.failure === undefined ? [] : [BusEvents.couldntRead(name, this.failure)];
  }

  unreached() {
    return this.answered || this.client.isLocal() ? [] : [this.client.host.name];
  }

  // A host that takes longer than it has is passed over, until it answers after all.
  async refresh(limit: number, reconnects: boolean) {
    const asked = this.ask(limit, reconnects).then(() => true);
    const late = HostBusEvents.after(this.client.isLocal() ? HostBusEvents.START_MS : HostBusEvents.ANSWER_MS).then(() => false);
    const inTime = await Promise.race([asked, late]);
    if (!inTime) this.answered = false;
  }

  // Resolves after ms, without keeping the app from quitting until then.
  private static after(ms: number) {
    return new Promise<void>((resolve) => void setTimeout(resolve, ms).unref());
  }

  // Has the host list them. The local machine's host server is started first where it doesn't run,
  // whatever reconnects says, as nothing else may have needed it yet.
  private async ask(limit: number, reconnects: boolean) {
    if (reconnects || this.client.isLocal()) await this.client.tryNow();
    try {
      this.keep(await this.client.busEvents(limit, this.list()?.revision));
      this.answered = true;
      this.failure = undefined;
    } catch (error) {
      this.answered = this.client.status() === 'connected';
      this.failure = error instanceof Error ? error.message : String(error);
    }
  }
}
