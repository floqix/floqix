import type { SessionPart } from '@/pages/session-hardware-review/lib/interfaces/SessionPart';
import { Loads } from '@/pages/session-hardware-review/lib/loads';
import { DemoRandom } from './demoRandom';
import type { PartScript } from './interfaces/PartScript';
import type { PartStep } from './interfaces/PartStep';
import type { ProgramScript } from './interfaces/ProgramScript';
import { LoadHistory } from './loadHistory';
import { SimulatedProgram } from './simulatedProgram';

// A part of the simulated session as its script has it (see PartScript): an agent that takes
// its steps in turn, a command at a time, until it ends, with the programs it leaves
// running in the background, which go on after it.
export class SimulatedPart {
  private readonly script: PartScript;
  private readonly random: DemoRandom;
  private readonly programs: SimulatedProgram[] = [];
  private readonly history = new LoadHistory();
  // The programs in the background it hasn't started yet.
  private readonly toKeep: PartScript['keeps'];
  // The steps left before it starts over, the one it's on, with when that ends, and the
  // command it runs, if any.
  private stepsLeft: PartStep[] = [];
  private stepEndsAt: number;
  private command?: SimulatedProgram;
  private shortCommands = 0;
  private at = 0;

  constructor(script: PartScript, seed: number) {
    this.script = script;
    this.random = new DemoRandom(seed);
    this.toKeep = [...script.keeps];
    this.stepEndsAt = script.startsAt;
  }

  // Moves it on to a moment of the clock (at), and reads what it takes then.
  moveTo(at: number) {
    this.at = at;
    if (this.ended()) this.command?.end(at);
    else if (this.started() && at >= this.stepEndsAt) this.takeNextStep();
    while (this.toKeep.length > 0 && at >= this.toKeep[0].from) this.keepNext();
    for (const program of this.programs) program.read(at);
    this.history.record(Loads.sum(this.programs.map((program) => program.now())));
  }

  started() {
    return this.at >= this.script.startsAt;
  }

  now() {
    return this.history.now();
  }

  // Ends one of its programs (key), as Stop does. A command stopped ends its step too, so
  // the agent goes on to the next.
  stop(key: string) {
    const program = this.programs.find((each) => each.key === key);
    program?.end(this.at);
    if (program && program === this.command) this.stepEndsAt = this.at;
  }

  reading(): SessionPart {
    const { key, kind, name, detail, startsAt, endsAt } = this.script;
    const running = this.programs.filter((program) => program.running());
    const over = this.programs.filter((program) => !program.running()).toReversed();
    return {
      key,
      kind,
      name,
      detail,
      state: this.ended() || this.script.waits ? 'finished' : 'working',
      startedAt: startsAt,
      endedAt: this.ended() ? endsAt : undefined,
      peak: this.history.peak(),
      history: this.history.all(),
      programs: [...running, ...over].map((program) => program.reading()),
      shortCommands: this.shortCommands,
    };
  }

  private ended() {
    return this.script.endsAt !== undefined && this.at >= this.script.endsAt;
  }

  // Ends the step it's on, with its command, and takes the next, from the first again once
  // it has taken them all.
  private takeNextStep() {
    this.command?.end(this.at);
    this.command = undefined;
    if (this.stepsLeft.length === 0) this.stepsLeft = [...this.script.steps];
    const step = this.stepsLeft.shift();
    if (!step) return;
    this.stepEndsAt = this.at + step.seconds;
    this.shortCommands += step.short ?? 0;
    if (step.program) this.command = this.start(step.program);
  }

  private keepNext() {
    const kept = this.toKeep.shift();
    if (kept) this.start(kept.program);
  }

  private start(script: ProgramScript) {
    const program = new SimulatedProgram(`${this.script.key}-${this.programs.length}`, script, this.random, this.at, this.history.length());
    this.programs.push(program);
    return program;
  }
}
