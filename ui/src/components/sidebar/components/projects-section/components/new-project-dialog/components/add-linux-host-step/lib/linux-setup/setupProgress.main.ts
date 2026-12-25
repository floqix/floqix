// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: where setting a Linux host up has got to (see LinuxSetup), as the page is told:
// each of its steps, as it is now. The setup runs one step at a time, and says here as that
// starts, what it finds, runs and waits for, and how it ends. It hears what the step's
// scripts print too, as their listener (see ScriptOutput). tell is called each time
// anything changes, once for all that changes at once, as when many lines come together.
import type { LinuxSetupOutputLine, LinuxSetupStep, LinuxSetupStepId } from '../../../../../../../../../../lib/bridge.ts';
import { HostSetupSteps } from '../hostSetupSteps.ts';
import type { ScriptListener } from '../interfaces/ScriptListener.main.ts';

// What a step may say of itself while it runs.
type StepFields = Partial<Pick<LinuxSetupStep, 'version' | 'found' | 'size'>>;

export class SetupProgress implements ScriptListener {
  // The most lines of a step's output that are kept, its last.
  private static readonly MAX_LINES = 200;

  private readonly began = Date.now();
  private readonly tell: () => void;
  // Whether tell is about to be called.
  private telling = false;
  private all: LinuxSetupStep[] = HostSetupSteps.ORDER.map(HostSetupSteps.pending);
  // The step under way, or the last that was.
  private current: LinuxSetupStepId = HostSetupSteps.ORDER[0];

  constructor(tell: () => void) {
    this.tell = tell;
  }

  // The steps as they are now, in the order they run.
  steps(): LinuxSetupStep[] {
    return this.all;
  }

  // The step that failed, by its name, if one has.
  failed() {
    return this.all.find((step) => step.state === 'failed')?.id;
  }

  // The step named id starts, finding out what's there first, or once it has failed, starts
  // again, which its output says under what it said the last time.
  start(id: LinuxSetupStepId) {
    this.current = id;
    const said = this.step().output;
    const output: LinuxSetupOutputLine[] = said.length ? [...said, { kind: 'note', text: 'Trying again' }] : [];
    this.set({ ...HostSetupSteps.pending(id), state: 'running', checking: true, started: this.now(), output });
  }

  // The step under way says fields of itself.
  say(fields: StepFields) {
    this.set({ ...this.step(), ...fields });
  }

  // The app says text of what the step under way did.
  note(text: string) {
    this.onLine({ kind: 'note', text });
  }

  // The step under way waits for something that keeps it from going on (why), which its
  // output says once for as long as it stays the same.
  waitFor(why: string) {
    if (this.step().problem === why) return;
    this.set({ ...this.step(), problem: why, waitsForCommand: false });
    this.onLine({ kind: 'error', text: why });
  }

  // The step under way waits for the user to run the app's command on the host, because of
  // problem, when there's more to say than that.
  waitForCommand(problem: string | null = null) {
    this.set({ ...this.step(), waitsForCommand: true, problem });
  }

  // What kept the step under way from going on (see waitFor) no longer does.
  goOn() {
    this.set({ ...this.step(), problem: null });
  }

  // The step under way starts over, with those before it done as of now, so that the time
  // the user took to run the app's command doesn't count as the setup's. What it waits for
  // stays as it was said, until it knows better.
  countFromNow() {
    const now = this.now();
    this.all = this.all.map((step) => (step.ended === null ? step : { ...step, started: now, ended: now }));
    this.set({ ...this.step(), started: now, output: [] });
  }

  // The step under way has ended: done, or found already there.
  end(state: 'done' | 'found') {
    this.set({ ...this.step(), state, checking: false, waitsForCommand: false, problem: null, progress: null, ended: this.now() });
  }

  // The step under way can't go on, because of problem, which its output ends with as an
  // error, in place of the same line from the host, if that's what it said last.
  fail(problem: string) {
    const step = this.step();
    const said = step.output.at(-1)?.text === problem ? step.output.slice(0, -1) : step.output;
    this.set({ ...step, state: 'failed', waitsForCommand: false, problem, progress: null, ended: this.now(), output: [...said, { kind: 'error', text: problem }] });
  }

  onLine(line: LinuxSetupOutputLine) {
    const step = this.step();
    this.set({ ...step, output: [...step.output, line].slice(-SetupProgress.MAX_LINES) });
  }

  onDownloaded(part: number) {
    this.set({ ...this.step(), progress: part });
  }

  // What the scripts tell that a step shows as it is: a version, and that the step has
  // found nothing there and installs it. The setup reads the rest.
  onTold(name: string, value: string) {
    if (name === 'version') this.say({ version: value });
    if (name === 'installing') this.set({ ...this.step(), checking: false });
  }

  private step() {
    return this.all.find((step) => step.id === this.current) ?? HostSetupSteps.pending(this.current);
  }

  private set(step: LinuxSetupStep) {
    this.all = this.all.map((each) => (each.id === step.id ? step : each));
    if (this.telling) return;
    this.telling = true;
    queueMicrotask(() => {
      this.telling = false;
      this.tell();
    });
  }

  // How long the setup has been under way, in seconds.
  private now() {
    return (Date.now() - this.began) / 1000;
  }
}
