import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { HardwareReading } from '@/pages/performance-tab-review/lib/interfaces/HardwareReading';
import type { ProcessFigure } from '@/pages/performance-tab-review/lib/interfaces/ProcessFigure';
import type { SessionTotals } from '@/pages/performance-tab-review/lib/interfaces/SessionTotals';
import type { SimulatedAnswer } from '@/pages/performance-tab-review/lib/interfaces/SimulatedAnswer';
import type { TokenCounts } from '@/pages/performance-tab-review/lib/interfaces/TokenCounts';
import type { WorkPhase } from '@/pages/performance-tab-review/lib/interfaces/WorkPhase';
import type { ContextReading } from '@/lib/bridge';
import { AnswerPlan } from './answerPlan';
import { DemoRandom } from './demoRandom';

// A made-up chat with Claude for the review's demos to show, as if the Performance tab
// read it: Claude's answers, with how their time went, the tokens they used and what that
// would cost, how full the context window is, and a reading every 2 s of the CPU and
// memory the session's processes take, claude and everything under it, and of the whole
// computer. It plays the chat's first 38 minutes as it's made, so the demos open on a
// chat with a history and on Claude starting an answer, then goes on live while its demo
// is on the page. Nothing here is measured: every figure is made up, from the same seed
// each time, so every demo shows the same chat.
export class PerformanceSimulation {
  // How often it reads, in seconds, as the Performance page reads every 2 s.
  static readonly STEP_SECONDS = 2;

  // The made-up computer: how many cores it has, and its memory, in bytes.
  static readonly CORES = 16;
  static readonly COMPUTER_MEMORY = 32 * 1024 ** 3;

  // How many readings it keeps: the last 10 minutes.
  static readonly KEPT_READINGS = 300;

  // How far into the chat the demos open, in seconds.
  private static readonly OPENS_AT = 38 * 60;

  // The context window, in tokens, how full it is as the chat starts (the system prompt
  // and the tools), and as the demos open, just under the 70% where the context meter
  // turns amber, so it crosses it as you watch; how full it gets before claude compacts
  // the conversation, and how full that leaves it.
  private static readonly CONTEXT_WINDOW = 200_000;
  private static readonly CONTEXT_AT_START = 24_000;
  private static readonly CONTEXT_AS_DEMOS_OPEN = 134_000;
  private static readonly COMPACTS_AT = 0.95;
  private static readonly CONTEXT_AFTER_COMPACTING = 41_000;

  // Prices in dollars per million tokens, made up for the made-up cost alone.
  private static readonly PRICES: TokenCounts = { input: 5, cacheWrite: 6.25, cacheRead: 0.5, output: 25 };

  // How long Claude waits for your next message, in seconds: while the chat's history is
  // made, as long as you'd take, and live, short, so the demo keeps moving.
  private static readonly PAUSE_IN_HISTORY: [number, number] = [20, 150];
  private static readonly PAUSE_LIVE = 12;

  private static readonly MB = 1024 ** 2;
  private static readonly GB = 1024 ** 3;

  private readonly random = new DemoRandom(7);
  private readonly answerList: SimulatedAnswer[] = [];
  private readonly readingList: HardwareReading[] = [];
  private readonly listeners = new Set<() => void>();
  private processList: ProcessFigure[] = [];
  private plan: WorkPhase[] = [];
  private current: WorkPhase = { kind: 'idle', label: AnswerPlan.IDLE_LABEL, seconds: 30 };
  // Seconds since the chat opened, and into the current phase.
  private clock = 0;
  private intoPhase = 0;
  private contextUsed = PerformanceSimulation.CONTEXT_AT_START;
  // Tokens that go into the context with the next request: tools' results and what
  // Claude wrote since the last one.
  private unsent = 0;
  private failedCalls = 0;
  // What the rest of the computer takes, which drifts.
  private otherCpu = 9;
  private otherMemory = 19 * PerformanceSimulation.GB;
  // The most the session's processes have taken since the chat opened, as Xcode keeps
  // the highest value it has seen.
  private highestCpu = 0;
  private highestMemory = 0;
  private changes = 0;
  // When the chat opened, as a Date.now() time, as if it had been open all along.
  private readonly openedAt: number;

  // Plays the chat's history up to where the demos open, on to the end of the answer
  // going on then, so the demos open on Claude starting the next.
  constructor() {
    while (this.clock < PerformanceSimulation.OPENS_AT || this.current.kind !== 'idle') this.step(false);
    this.contextUsed = PerformanceSimulation.CONTEXT_AS_DEMOS_OPEN;
    this.openedAt = Date.now() - this.clock * 1_000;
    this.startAnswer(AnswerPlan.OPENING_PROMPT, [...AnswerPlan.OPENING]);
  }

  // The chat for the demo that calls it, made once for it, which draws the demo again at
  // each reading while it's on the page.
  static usePerformanceSimulation() {
    const made = useRef<PerformanceSimulation | null>(null);
    made.current ??= new PerformanceSimulation();
    const simulation = made.current;
    useSyncExternalStore(simulation.subscribe, simulation.version);
    useEffect(() => simulation.run(), [simulation]);
    return simulation;
  }

  // What Claude is doing now, and for how long it has, in seconds.
  phase() {
    return this.current;
  }

  secondsIntoPhase() {
    return this.intoPhase;
  }

  // Claude's answers, the first first, the last still going while Claude works on it.
  answers(): readonly SimulatedAnswer[] {
    return this.answerList;
  }

  // The answer Claude is working on, if it's working.
  answerNow() {
    const last = this.answerList.at(-1);
    return last && last.endedAt === undefined ? last : undefined;
  }

  // The chat so far, all its answers together.
  totals(): SessionTotals {
    const answers = this.answerList;
    const sum = (figure: (answer: SimulatedAnswer) => number) => answers.reduce((total, answer) => total + figure(answer), 0);
    const claudeSeconds = sum((answer) => answer.claudeSeconds);
    const toolSeconds = sum((answer) => answer.toolSeconds);
    const waitSeconds = sum((answer) => answer.waitSeconds);
    return {
      openSeconds: this.clock,
      workingSeconds: claudeSeconds + toolSeconds + waitSeconds,
      claudeSeconds,
      toolSeconds,
      waitSeconds,
      answers: answers.length,
      requests: sum((answer) => answer.requests),
      tokens: {
        input: sum((answer) => answer.tokens.input),
        cacheWrite: sum((answer) => answer.tokens.cacheWrite),
        cacheRead: sum((answer) => answer.tokens.cacheRead),
        output: sum((answer) => answer.tokens.output),
      },
      cost: sum((answer) => answer.cost),
      toolCalls: sum((answer) => answer.toolCalls),
      failedCalls: this.failedCalls,
    };
  }

  // The last readings (count of them, at most the 10 minutes kept), the oldest first.
  readings(count = PerformanceSimulation.KEPT_READINGS): readonly HardwareReading[] {
    return this.readingList.slice(-count);
  }

  latest(): HardwareReading {
    return this.readingList[this.readingList.length - 1];
  }

  // The processes under the session in the latest reading, claude's first.
  processes(): readonly ProcessFigure[] {
    return this.processList;
  }

  // The most CPU the session's processes have taken since the chat opened, as a share of
  // the whole computer, in percent, and the most memory, in bytes.
  highest() {
    return { cpu: this.highestCpu, memory: this.highestMemory };
  }

  // How full the context window is, in tokens, as the context meter under the text box
  // shows it.
  context(): ContextReading {
    return { used: this.contextUsed, window: PerformanceSimulation.CONTEXT_WINDOW };
  }

  // A moment of the chat, in seconds since it opened, as a Date.now() time, for what
  // counts time on the wall clock, such as the chat's working row.
  timeOf(seconds: number) {
    return this.openedAt + seconds * 1_000;
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly version = () => this.changes;

  // Reads every 2 s until the function it hands back stops it.
  private run() {
    const timer = window.setInterval(() => this.readLive(), PerformanceSimulation.STEP_SECONDS * 1_000);
    return () => window.clearInterval(timer);
  }

  private readLive() {
    this.step(true);
    this.changes += 1;
    for (const listener of this.listeners) listener();
  }

  // Moves the chat on by one reading: what Claude did meanwhile goes to the answer it's
  // working on, the computer is read, and the next phase starts once this one is over.
  private step(live: boolean) {
    this.clock += PerformanceSimulation.STEP_SECONDS;
    this.intoPhase += PerformanceSimulation.STEP_SECONDS;
    const answer = this.answerNow();
    if (answer) this.spend(answer);
    this.read(answer);
    if (this.intoPhase >= this.current.seconds) this.nextPhase(live);
  }

  // What the current phase adds to the answer (answer) over a reading's time: the model's
  // time, and the tokens it reads and writes, a tool's time and its call, or the time
  // spent waiting for you.
  private spend(answer: SimulatedAnswer) {
    const seconds = PerformanceSimulation.STEP_SECONDS;
    const starting = this.intoPhase === seconds;
    if (this.current.kind === 'claude') {
      if (starting) this.request(answer);
      const written = Math.round(this.random.between(70, 110) * seconds);
      answer.tokens.output += written;
      this.unsent += written;
      answer.claudeSeconds += seconds;
    } else if (this.current.kind === 'tool') {
      if (starting) this.callTool(answer);
      answer.toolSeconds += seconds;
    } else if (this.current.kind === 'wait') {
      answer.waitSeconds += seconds;
    }
    answer.cost = PerformanceSimulation.priced(answer.tokens);
  }

  // A request of the model: it reads the whole conversation back from the cache, and
  // writes what's new since the last request to it, which fills the context window, until
  // claude compacts the conversation.
  private request(answer: SimulatedAnswer) {
    const input = Math.round(this.random.between(40, 320));
    answer.requests += 1;
    answer.tokens.cacheRead += this.contextUsed;
    answer.tokens.cacheWrite += this.unsent;
    answer.tokens.input += input;
    this.contextUsed += this.unsent + input;
    this.unsent = 0;
    if (this.contextUsed > PerformanceSimulation.CONTEXT_WINDOW * PerformanceSimulation.COMPACTS_AT) {
      this.contextUsed = PerformanceSimulation.CONTEXT_AFTER_COMPACTING;
    }
  }

  // A tool call: its result goes into the conversation with the next request, and now
  // and then it fails.
  private callTool(answer: SimulatedAnswer) {
    answer.toolCalls += 1;
    this.unsent += Math.round(this.random.between(1_500, 12_000));
    if (this.random.chance(0.04)) this.failedCalls += 1;
  }

  // A reading of the computer: claude, which works harder while the model writes, and
  // holds more memory as the conversation grows; an MCP server it runs; the processes of
  // a command running now, whose load climbs over its first 4 s; and the rest of the
  // computer, which drifts.
  private read(answer: SimulatedAnswer | undefined) {
    const { MB, GB } = PerformanceSimulation;
    const kind = this.current.kind;
    const claudeCpu = { claude: [0.8, 2.2], tool: [0.3, 0.9], wait: [0.1, 0.3], idle: [0.05, 0.2] }[kind];
    const load = kind === 'tool' ? this.current.load : undefined;
    const climb = Math.min(1, this.intoPhase / 4);
    this.processList = [
      {
        key: 'claude',
        name: 'claude',
        detail: 'this chat',
        cpu: this.random.between(claudeCpu[0], claudeCpu[1]),
        memory: 290 * MB + this.contextUsed * 900 + this.random.between(0, 6) * MB,
      },
      { key: 'mcp', name: 'node', detail: 'MCP server', cpu: this.random.between(0.05, 0.25), memory: 84 * MB + this.random.between(0, 2) * MB },
      ...(load?.processes ?? []).map((process, index) => ({
        key: `command-${index}`,
        name: process.name,
        detail: process.detail,
        cpu: load ? load.cpu * process.share * climb * this.random.between(0.85, 1.15) : 0,
        memory: load ? load.memory * process.share * climb : 0,
      })),
    ];
    const sessionCpu = this.processList.reduce((sum, process) => sum + process.cpu, 0);
    const sessionMemory = this.processList.reduce((sum, process) => sum + process.memory, 0);
    this.otherCpu = Math.min(16, Math.max(5, this.otherCpu + this.random.between(-1.2, 1.2)));
    this.otherMemory = Math.min(19.6 * GB, Math.max(18.4 * GB, this.otherMemory + this.random.between(-60, 60) * MB));
    this.readingList.push({
      at: this.clock,
      sessionCpu,
      sessionMemory,
      sessionProcesses: this.processList.length,
      computerCpu: Math.min(100, this.otherCpu + sessionCpu),
      computerMemory: this.otherMemory + sessionMemory,
      kind,
      doing: this.current.label,
      answer: answer?.number,
    });
    if (this.readingList.length > PerformanceSimulation.KEPT_READINGS) this.readingList.shift();
    if (answer) answer.peakCpu = Math.max(answer.peakCpu, sessionCpu);
    this.highestCpu = Math.max(this.highestCpu, sessionCpu);
    this.highestMemory = Math.max(this.highestMemory, sessionMemory);
  }

  // The next phase of the answer; once the answer is written, a pause while Claude waits
  // for your next message (live, a short one); and after that, your next message.
  private nextPhase(live: boolean) {
    const next = this.plan.shift();
    if (next) {
      this.begin(next);
      return;
    }
    const answer = this.answerNow();
    if (answer) {
      answer.endedAt = this.clock;
      const pause = live ? PerformanceSimulation.PAUSE_LIVE : this.random.between(...PerformanceSimulation.PAUSE_IN_HISTORY);
      this.begin({ kind: 'idle', label: AnswerPlan.IDLE_LABEL, seconds: Math.round(pause / 2) * 2 });
      return;
    }
    this.startAnswer(AnswerPlan.PROMPTS[this.answerList.length % AnswerPlan.PROMPTS.length], AnswerPlan.phasesFrom(this.random));
  }

  // Your message (prompt), and the answer Claude starts on it, which goes through phases.
  private startAnswer(prompt: string, phases: WorkPhase[]) {
    this.answerList.push({
      number: this.answerList.length + 1,
      prompt,
      startedAt: this.clock,
      claudeSeconds: 0,
      toolSeconds: 0,
      waitSeconds: 0,
      requests: 0,
      tokens: { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 },
      cost: 0,
      toolCalls: 0,
      peakCpu: 0,
    });
    this.plan = phases;
    this.nextPhase(false);
  }

  private begin(phase: WorkPhase) {
    this.current = phase;
    this.intoPhase = 0;
  }

  // What tokens (tokens) would cost at the made-up prices, in dollars.
  private static priced(tokens: TokenCounts) {
    const { PRICES } = PerformanceSimulation;
    return (
      (tokens.input * PRICES.input + tokens.cacheWrite * PRICES.cacheWrite + tokens.cacheRead * PRICES.cacheRead + tokens.output * PRICES.output) /
      1_000_000
    );
  }
}
