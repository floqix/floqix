import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { SimulatedMachine } from '@/pages/session-hardware-review/lib/simulatedMachine';
import { DemoRandom } from './demoRandom';
import { LoadHistory } from './loadHistory';
import { SessionScripts, type SessionName } from './sessionScripts';
import { SimulatedPart } from './simulatedPart';

// A simulated session for the review's demos to measure, as the Performance tab would: a
// reading every 2 s of what each part of it takes from the machine (see SessionPart), and
// of what the local machine is taking. It plays its first 10 minutes as it's made, so the
// demos open on a session with a history, then goes on live while its demo is on the page.
// Nothing here is measured: every figure is simulated, the same from one run to the next,
// so every demo shows the same session.
export class SessionSimulation {
  // How often it reads, in seconds, as the Performance page does.
  static readonly STEP_SECONDS = 2;

  // How far in the demos open, in seconds.
  private static readonly OPENS_AT = LoadHistory.KEPT * SessionSimulation.STEP_SECONDS;

  // What the rest of the local machine takes: between so much and so much.
  private static readonly OTHERS_LEAST: Load = { cpu: 6, memory: 16.8 * SimulatedMachine.GB };
  private static readonly OTHERS_MOST: Load = { cpu: 13, memory: 17.6 * SimulatedMachine.GB };

  private readonly simulatedParts: SimulatedPart[];
  private readonly random = new DemoRandom(97);
  private readonly sessionHistory = new LoadHistory();
  private readonly machineHistory = new LoadHistory();
  private readonly listeners = new Set<() => void>();
  private others: Load = { cpu: 9, memory: 17.1 * SimulatedMachine.GB };
  private at = 0;

  constructor(name: SessionName) {
    this.simulatedParts = SessionScripts.of(name).map((script, index) => new SimulatedPart(script, 11 + index));
    while (this.at < SessionSimulation.OPENS_AT) this.step();
  }

  // The session called name for the demo that calls it, made once for it, which draws the
  // demo again at each reading while it's on the page.
  static useSessionSimulation(name: SessionName) {
    const [simulation] = useState(() => new SessionSimulation(name));
    useSyncExternalStore(simulation.subscribe, simulation.clock);
    useEffect(() => simulation.run(), [simulation]);
    return simulation;
  }

  // How long the session has been open, in seconds: the time that what its parts say of
  // when they started and ended is on.
  readonly clock = () => this.at;

  // The parts of the session that have started, each with what it takes now.
  parts(): SessionPart[] {
    return this.simulatedParts.filter((part) => part.started()).map((part) => part.reading());
  }

  // What the session takes, all its parts together, at each reading kept, the oldest
  // first, and what the local machine does, the session included.
  session(): readonly Load[] {
    return this.sessionHistory.all();
  }

  machine(): readonly Load[] {
    return this.machineHistory.all();
  }

  // Ends one of the session's programs (key; see SessionProgram), as Stop does.
  stop(key: string) {
    for (const part of this.simulatedParts) part.stop(key);
    this.readLive();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // Reads every 2 s until the function it hands back stops it.
  private run() {
    const timer = window.setInterval(() => this.readLive(), SessionSimulation.STEP_SECONDS * 1_000);
    return () => window.clearInterval(timer);
  }

  private readLive() {
    this.step();
    for (const listener of this.listeners) listener();
  }

  private step() {
    this.at += SessionSimulation.STEP_SECONDS;
    for (const part of this.simulatedParts) part.moveTo(this.at);
    const session = Loads.sum(this.simulatedParts.map((part) => part.now()));
    this.others = this.drifted();
    this.sessionHistory.record(session);
    const machine = Loads.sum([this.others, session]);
    this.machineHistory.record({ cpu: Math.min(100, machine.cpu), memory: Math.min(SimulatedMachine.MEMORY, machine.memory) });
  }

  // What everything else takes a reading later: a little more or less.
  private drifted(): Load {
    const { OTHERS_LEAST, OTHERS_MOST } = SessionSimulation;
    const near = (value: number, by: number, least: number, most: number) =>
      Math.min(most, Math.max(least, value + this.random.between(-by, by)));
    return {
      cpu: near(this.others.cpu, 1.6, OTHERS_LEAST.cpu, OTHERS_MOST.cpu),
      memory: near(this.others.memory, 0.05 * SimulatedMachine.GB, OTHERS_LEAST.memory, OTHERS_MOST.memory),
    };
  }
}
