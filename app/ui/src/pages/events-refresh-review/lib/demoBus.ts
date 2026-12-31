import type { BusEventListing } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import type { DemoScenario } from './demo-scenario/demoScenario';
import type { DemoReading } from './interfaces/DemoReading';
import type { OfflineHost } from './interfaces/OfflineHost';
import { SampleTurns } from './sample-turns/sampleTurns';

// The event buses that a demo's page reads, the app's own and those of its hosts, all of them made
// up: the events that they've received as the demo starts, as its scenario has them, and those that
// come after. Each event has its time, and a read finds only those whose time has come, so the ones
// that a message causes are all here from the moment you send it.
export class DemoBus {
  // How long a read takes, in ms, and the first, which waits for the hosts to answer.
  private static readonly READ_MS = 30;
  private static readonly FIRST_READ_MS = 500;

  // How long the app takes to reach a host that's back, in ms.
  private static readonly CONNECT_MS = 1_500;

  // While sessions work by themselves, how long after each turn the next one starts, in ms, and how
  // many there are at most, as a page left open would otherwise fill up.
  private static readonly TURN_EVERY_MS = 5_000;
  private static readonly TURNS = 120;

  // Why every read fails, where one does.
  static readonly FAILURE = "the app's main process didn't answer";

  private readonly scenario: DemoScenario;
  private readonly turns = new SampleTurns(new IdSource());
  private events: BusEventListing[];
  private offline: OfflineHost[];
  private readonly startedAt = Date.now();
  private wasRead = false;
  // Whether the demo is on screen, how many turns have started by themselves, and when the next does,
  // the first a second after the demo comes on screen.
  private watched = false;
  private started = 0;
  private nextTurnAt = 0;

  // The buses as scenario has them, which begins as they're made.
  constructor(scenario: DemoScenario) {
    this.scenario = scenario;
    this.events = scenario.events(this.turns, this.startedAt);
    this.offline = scenario.offlineHosts(this.turns, this.startedAt);
  }

  // As if you had sent a message in a session.
  sendMessage() {
    this.events = [...this.events, ...this.turns.live(Date.now())];
  }

  // The events that the app can see now. It fails when the scenario has reading fail.
  async read() {
    await DemoBus.after(this.wasRead ? DemoBus.READ_MS : DemoBus.FIRST_READ_MS);
    this.wasRead = true;
    if (this.scenario.failingForMs > 0) throw new Error(DemoBus.FAILURE);
    return this.readingAt(Date.now());
  }

  // When the page last read the events, before the demo started, in a scenario where every read has
  // failed since, or 0 in any other.
  failingSince() {
    const { failingForMs } = this.scenario;
    return failingForMs > 0 ? this.startedAt - failingForMs : 0;
  }

  // What a read at a time (at) finds.
  readingAt(at: number): DemoReading {
    this.startTurns(at);
    const events = this.events
      .filter(({ receivedAt }) => receivedAt <= at)
      .map((event) => DemoBus.asOf(event, at))
      .toSorted(DemoBus.inOrder);
    const missing = this.offline.map(DemoBus.missingFrom).at(0);
    const onBus = events.filter((event) => event.onBus).map(({ id }) => id);
    return { events, missing, revision: [events.length, missing, ...onBus].join(' ') };
  }

  // Whether the app can't reach a host.
  hasOfflineHost() {
    return this.offline.length > 0;
  }

  // Tries the hosts that are offline again, as Reconnect does on the Hosts page. Here, they're back,
  // with the events that they've received meanwhile.
  async reconnect() {
    if (!this.hasOfflineHost()) return;
    await DemoBus.after(DemoBus.CONNECT_MS);
    this.events = [...this.events, ...this.offline.flatMap(({ missed }) => missed)];
    this.offline = [];
  }

  // The demo has come on screen, or gone from it. Sessions only work by themselves while it's there,
  // so a busy demo is still busy when you get to it.
  watch(onScreen: boolean) {
    this.watched = onScreen;
    this.nextTurnAt = Math.max(this.nextTurnAt, Date.now() + 1_000);
  }

  // Resolves after ms.
  static after(ms: number) {
    return new Promise<void>((resolve) => void setTimeout(resolve, ms));
  }

  // Starts the turns due by a time (at), where sessions work by themselves.
  private startTurns(at: number) {
    if (!this.scenario.busy || !this.watched || this.started >= DemoBus.TURNS || at < this.nextTurnAt) return;
    this.events = [...this.events, ...this.turns.live(this.nextTurnAt)];
    this.started += 1;
    this.nextTurnAt = at + DemoBus.TURN_EVERY_MS;
  }

  // Why events of an offline host may be missing.
  private static missingFrom({ name, since }: OfflineHost) {
    const time = new Date(since).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return `${name} is offline. Its events since ${time} come in once it's back.`;
  }

  // An event as it is at a time (at), when it may still be on its bus.
  private static asOf(event: BusEventListing, at: number) {
    const { removedAt = at } = event;
    return removedAt > at ? { ...event, onBus: true, removedAt: undefined } : event;
  }

  // Sorts the events still on a bus before the rest, and each the newest first.
  private static inOrder(a: BusEventListing, b: BusEventListing) {
    return Number(b.onBus) - Number(a.onBus) || b.receivedAt - a.receivedAt;
  }
}
