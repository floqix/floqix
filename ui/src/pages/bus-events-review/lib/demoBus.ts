import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { IdSource } from '@/lib/idSource';
import type { Scenario } from './demoScenario';
import type { DemoEvent } from './interfaces/DemoEvent';
import type { DemoHost } from './interfaces/DemoHost';
import type { DemoSession } from './interfaces/DemoSession';
import type { DemoStart } from './interfaces/DemoStart';
import type { Outage } from './interfaces/Outage';
import { SampleEvents } from './sampleEvents';
import { SampleSessions } from './sampleSessions';

// What the app has of the event bus, in the order it came: an event, or a while in which it
// couldn't reach a host.
export type BusItem = DemoEvent | Outage;

// What one demo's page shows: the events that the app would have kept of what each host's event
// bus carries, and those that come as you send messages. It also keeps what the demo last said of
// a click that would have left it (said).
export class DemoBus {
  // The most events that the app keeps.
  static readonly KEPT = 1_000;

  // What a message you send has its session go through, each state with how many ms after. The app
  // answers the first time Claude asks by itself, and you answer the second time.
  private static readonly TURN: [ms: number, state: string][] = [
    [0, 'running'],
    [1_800, 'requires_action'],
    [1_812, 'running'],
    [3_600, 'requires_action'],
    [5_600, 'running'],
    [7_600, 'idle'],
  ];

  readonly hosts: DemoHost[];
  private view: { items: BusItem[]; since: number; published: number; said: string };
  private readonly ids: IdSource;
  // The state each session was last in, by its process.
  private readonly states = new Map<string, string>();
  // The sessions that your next messages go to, one after another.
  private upNext: DemoSession[];
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly listeners = new Set<() => void>();

  constructor({ hosts, items, since, published }: DemoStart) {
    this.hosts = hosts;
    this.view = { items, since, published, said: '' };
    this.ids = new IdSource((items.at(-1)?.id ?? 0) + 1);
    for (const item of items) {
      if (item.is === 'event' && item.details.state) this.states.set(String(item.details.process), String(item.details.state));
    }
    this.upNext = SampleSessions.LIVE.filter((session) => hosts.some((host) => host.id === session.hostId));
  }

  // The bus of a demo that starts from a scenario, and starts over with each new run.
  static useDemoBus(scenario: Scenario, run: number) {
    const bus = useMemo(() => new DemoBus(SampleEvents.of(scenario, Date.now())), [scenario, run]);
    useSyncExternalStore(bus.subscribe, bus.current);
    useEffect(() => () => bus.stop(), [bus]);
    return bus;
  }

  // What the app has kept, the oldest first.
  items() {
    return this.view.items;
  }

  // The events among it.
  events() {
    return this.view.items.filter((item) => item.is === 'event');
  }

  // Since when it has kept them (a Date.now() time).
  since() {
    return this.view.since;
  }

  // How many events were published since then.
  published() {
    return this.view.published;
  }

  // The ID of what came last, or 0 before anything has.
  latestId() {
    return this.view.items.at(-1)?.id ?? 0;
  }

  // Whether an event of a process was lost since then, which the page's tab gets an indicator for.
  hasLostEvent() {
    return this.events().some((event) => event.type === 'ProcessEventLostEvent');
  }

  // The host with the ID id, one of the demo's.
  hostOf(id: number) {
    return this.hosts.find((host) => host.id === id);
  }

  said() {
    return this.view.said;
  }

  say(words: string) {
    this.change({ said: words });
  }

  // Forgets every event so far, as the page's Clear does.
  clear() {
    this.change({ items: [], since: Date.now(), published: 0, said: '' });
  }

  // Has the next session work on a message, so that its events come over the next few seconds.
  sendMessage() {
    const [session, ...others] = this.upNext;
    this.upNext = [...others, session];
    for (const [ms, state] of DemoBus.TURN) this.timers.add(setTimeout(() => this.changeState(session, state), ms));
    this.say(`You sent a message in “${session.title}”, on ${this.hostOf(session.hostId)?.name}. Claude works on it for 8 seconds.`);
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly current = () => this.view;

  // Publishes that a session is in another state, unless it's in that one already.
  private changeState({ process, sessionId, hostId }: DemoSession, state: string) {
    const previousState = this.states.get(process);
    if (previousState === state) return;
    this.states.set(process, state);
    const details = { process, sessionId, state, ...(previousState && { previousState }) };
    this.publish({ is: 'event', id: this.ids.newId(), hostId, type: 'SessionStateChangedEvent', occurredAt: Date.now(), details, arrivedAt: Date.now() });
  }

  private publish(event: DemoEvent) {
    this.change({ items: [...this.view.items, event].slice(-DemoBus.KEPT), published: this.view.published + 1 });
  }

  // Ends what your messages started, once the demo has started over or gone.
  private stop() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
  }

  private change(changes: Partial<DemoBus['view']>) {
    this.view = { ...this.view, ...changes };
    for (const listener of this.listeners) listener();
  }
}
