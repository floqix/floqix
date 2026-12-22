import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ReportedArtifact } from '@/lib/bridge';
import type { DemoChat } from './demoChat';

// Option F's flights: which of a demo chat's commits and pull requests are on their way
// from the conversation to the side panel's button. Each that arrives while you watch
// with the panel closed flies for FLIGHT_MS, then lands, and only then counts on the
// button. None flies under reduced motion, while the panel is open, or for what arrived
// while you were away.
export class ArrivalFlights {
  // How long a flight takes, from showing at the end of the conversation to landing.
  static readonly FLIGHT_MS = 1_100;

  private readonly listeners = new Set<() => void>();
  private readonly timers: ReturnType<typeof setTimeout>[] = [];
  private version = 0;
  private upTo = 0;
  private flying: ReportedArtifact[] = [];

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly snapshot = () => this.version;

  // What's in the air, the first first.
  inAir() {
    return this.flying;
  }

  stop() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.length = 0;
  }

  // A demo's flights, which follow chat: what arrives while you watch with the panel
  // closed takes off, unless motion is reduced (still).
  static useArrivalFlights(chat: DemoChat, still: boolean) {
    const [flights] = useState(() => new ArrivalFlights());
    useSyncExternalStore(flights.subscribe, flights.snapshot);
    const arrived = chat.artifacts().length;
    const flies = chat.moment() === 'watch' && !chat.isPanelOpen() && !still;

    useEffect(() => {
      flights.follow(chat.artifacts(), flies);
    }, [flights, chat, arrived, flies]);

    useEffect(() => () => flights.stop(), [flights]);
    return flights;
  }

  // Takes in what has arrived (artifacts): the new ones take off when they fly (flies).
  // The chat starting over grounds everything.
  private follow(artifacts: ReportedArtifact[], flies: boolean) {
    if (artifacts.length < this.upTo) {
      this.stop();
      this.flying = [];
      this.changed();
    }
    const fresh = artifacts.slice(this.upTo);
    this.upTo = artifacts.length;
    if (!flies || fresh.length === 0) return;
    this.flying = [...this.flying, ...fresh];
    for (const artifact of fresh) this.timers.push(setTimeout(() => this.land(artifact), ArrivalFlights.FLIGHT_MS));
    this.changed();
  }

  private land(artifact: ReportedArtifact) {
    this.flying = this.flying.filter((flight) => flight !== artifact);
    this.changed();
  }

  private changed() {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }
}
