import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import type { SessionProgram } from '@/pages/session-hardware-review/lib/interfaces/SessionProgram';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { SimulatedMachine } from '@/pages/session-hardware-review/lib/simulatedMachine';
import type { DemoRandom } from './demoRandom';
import type { ProcessScript } from './interfaces/ProcessScript';
import type { ProgramScript } from './interfaces/ProgramScript';
import { LoadHistory } from './loadHistory';

// A program running in the simulated session, as its script has it (see ProgramScript), from
// the moment it starts until it's ended: what each of its processes takes at each reading,
// which wavers as a real one's does.
export class SimulatedProgram {
  // How long a program that goes to full takes to climb there, in seconds, and how long
  // its memory does.
  private static readonly CLIMB = 6;
  private static readonly FILL = 40;

  // How often one that spikes does, and for how long, in seconds, and what share of its
  // full load it takes in between.
  private static readonly SPIKE_EVERY = 34;
  private static readonly SPIKE = 6;
  private static readonly REST = 0.03;

  readonly key: string;
  private readonly script: ProgramScript;
  private readonly random: DemoRandom;
  private readonly startedAt: number;
  private readonly history: LoadHistory;
  // Each of its processes, by its process ID, with the script it follows and
  // what it took.
  private readonly processes: { pid: number; script: ProcessScript; history: LoadHistory }[];
  private endedAt?: number;

  // Starts the program script describes at a moment of the clock (at), after so many
  // readings (before). Its key tells it apart, and random gives it its wavering.
  constructor(key: string, script: ProgramScript, random: DemoRandom, at: number, before: number) {
    this.key = key;
    this.script = script;
    this.random = random;
    this.startedAt = at;
    this.history = new LoadHistory(before);
    this.processes = script.processes.flatMap((process) =>
      Array.from({ length: process.count ?? 1 }, () => ({ pid: random.wholeBetween(600, 8_900) * 4, script: process, history: new LoadHistory(before) })),
    );
  }

  running() {
    return this.endedAt === undefined;
  }

  end(at: number) {
    this.endedAt ??= at;
  }

  // Reads what it takes at a moment of the clock (at): nothing once it has ended.
  read(at: number) {
    const loads = this.processes.map(({ script, history }) => {
      const load = this.running() ? this.loadOf(script, at - this.startedAt) : Loads.NOTHING;
      history.record(load);
      return load;
    });
    this.history.record(Loads.sum(loads));
  }

  now() {
    return this.history.now();
  }

  reading(): SessionProgram {
    return {
      key: this.key,
      name: this.script.name,
      line: this.script.line,
      startedAt: this.startedAt,
      endedAt: this.endedAt,
      peak: this.history.peak(),
      history: this.history.all(),
      processes: this.processes.map(({ pid, script, history }) => ({ pid, name: script.name, detail: script.detail, history: history.all() })),
    };
  }

  // What one of its processes takes, by its script, so many seconds in (into).
  private loadOf(script: ProcessScript, into: number): Load {
    return {
      cpu: SimulatedMachine.shareOf(script.cores) * this.busyness(into) * this.random.between(0.82, 1.14),
      memory: script.megabytes * SimulatedMachine.MB * this.filled(into) * this.random.between(0.985, 1.015),
    };
  }

  // What share of its full load it's at by then.
  private busyness(into: number) {
    if (this.script.rhythm === 'steady') return 1;
    if (this.script.rhythm === 'full') return Math.min(1, 0.15 + into / SimulatedProgram.CLIMB);
    return into % SimulatedProgram.SPIKE_EVERY < SimulatedProgram.SPIKE ? 1 : SimulatedProgram.REST;
  }

  // What share of its memory it holds by then.
  private filled(into: number) {
    if (this.script.rhythm !== 'full') return 1;
    return Math.min(1, 0.35 + (0.65 * into) / SimulatedProgram.FILL);
  }
}
