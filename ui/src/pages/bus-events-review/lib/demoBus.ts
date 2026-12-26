import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { IdSource } from '@/lib/idSource';
import type { Scenario } from './demoScenario';
import type { DemoEvent } from './interfaces/DemoEvent';
import { SampleEvents } from './sampleEvents';

// What one demo's page shows: every event that the event bus has received, those it has removed
// too, and those you publish while you try it. It also keeps what the demo last said of a click
// that does nothing in it (said).
export class DemoBus {
  // How long an event you publish stays on the bus, in ms: long enough to see it there.
  private static readonly STAYS_MS = 2_000;

  private readonly scenario: Scenario;
  private readonly ids: IdSource;
  private view: { events: DemoEvent[]; said: string };
  // How many events you have published.
  private published = 0;
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly listeners = new Set<() => void>();

  constructor(scenario: Scenario) {
    const events = SampleEvents.of(scenario, Date.now());
    this.scenario = scenario;
    this.ids = new IdSource(events.length + 1);
    this.view = { events: DemoBus.inOrder(events), said: '' };
  }

  // The bus of a demo that starts from a scenario, and starts over with each new run.
  static useDemoBus(scenario: Scenario, run: number) {
    const bus = useMemo(() => new DemoBus(scenario), [scenario, run]);
    useSyncExternalStore(bus.subscribe, bus.current);
    useEffect(() => () => bus.stop(), [bus]);
    return bus;
  }

  // Every event, in the order the page lists them: the newest first, those still on the bus before
  // the rest. It's another array once anything in it has changed.
  events() {
    return this.view.events;
  }

  // How many of them are still on the bus.
  onBus() {
    return this.view.events.filter(DemoBus.isOnBus).length;
  }

  said() {
    return this.view.said;
  }

  say(words: string) {
    this.change({ said: words });
  }

  // Has the bus receive the next of the scenario's events, and remove it two seconds later.
  publish() {
    const id = this.ids.newId();
    const event = { ...SampleEvents.next(this.scenario, this.published), id, receivedAt: Date.now() };
    this.published += 1;
    this.change({ events: DemoBus.inOrder([...this.view.events, event]), said: '' });
    this.timers.add(setTimeout(() => this.remove(id), DemoBus.STAYS_MS));
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // Whether an event is still on the bus.
  static isOnBus(event: DemoEvent) {
    return event.removedAt === undefined;
  }

  private static inOrder(events: DemoEvent[]) {
    return events.toSorted((a, b) => Number(DemoBus.isOnBus(b)) - Number(DemoBus.isOnBus(a)) || b.id - a.id);
  }

  private readonly current = () => this.view;

  private remove(id: number) {
    const events = this.view.events.map((event) => (event.id === id ? { ...event, removedAt: Date.now() } : event));
    this.change({ events: DemoBus.inOrder(events) });
  }

  // Leaves what you published where it is, once the demo has started over or gone.
  private stop() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
  }

  private change(changes: Partial<DemoBus['view']>) {
    this.view = { ...this.view, ...changes };
    for (const listener of this.listeners) listener();
  }
}
