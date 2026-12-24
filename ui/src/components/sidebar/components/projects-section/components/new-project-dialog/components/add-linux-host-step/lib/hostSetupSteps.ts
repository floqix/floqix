import type { LinuxSetupStep, LinuxSetupStepId, SignInState } from '../../../../../../../../../lib/bridge.ts';
import type { SetupStepState } from '../../../lib/setupStepStyles.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

// The three chapters a setup is told in (see HostSetupChapters).
export type SetupChapterId = 'connect' | 'install' | 'finish';

// Its steps: those the main process runs, and signing in to Claude, which comes last.
export type SetupStepId = LinuxSetupStepId | 'signin';

// A step's line and the line under it, in one state.
type Words = { title: string; detail: string };

// What the app knows of a step before it runs: its chapter, its names, and its words in
// each state it can be in, for the host it sets up.
type StepDefinition = {
  chapter: SetupChapterId;
  // Its name in a chapter that hasn't started, which lists what's in it.
  name: string;
  // What it installs or finds, as a summary names it, such as "Node.js 24.24.0"; null for a
  // step a summary doesn't name.
  summaryName: ((step: SetupStep) => string) | null;
  words: (step: SetupStep, host: LinuxHost) => Partial<Record<SetupStepState, Words>>;
};

// The steps of setting up a Linux host, as the app tells them: their order, the chapter
// each belongs to, and their words in each state, after those the user picked in the design
// review of how setup shows (see AddLinuxHostStep's notes).
export class HostSetupSteps {
  // How long the app waits for the host to respond before it says what may be wrong, in
  // seconds: by then, a host that can be reached has responded.
  private static readonly WAITING_LONG_S = 5;

  private static readonly STEPS: Record<SetupStepId, StepDefinition> = {
    reach: {
      chapter: 'connect',
      name: 'Connection',
      summaryName: null,
      words: (step, host) => ({
        pending: { title: `Reach ${host.address}`, detail: '' },
        running: {
          title: `Waiting for ${host.address}`,
          detail: HostSetupSteps.isWaitingLong(step) && step.problem ? `Still waiting. ${step.problem}` : `Connecting on port ${host.port}`,
        },
        done: { title: `Reached ${host.address}`, detail: `It responded on port ${host.port}` },
        failed: { title: `Couldn't reach ${host.address}`, detail: step.problem ?? '' },
      }),
    },
    verify: {
      chapter: 'connect',
      name: 'Pairing',
      summaryName: null,
      words: (step) => ({
        pending: { title: 'Verify the host', detail: '' },
        running: { title: 'Verifying the host', detail: 'Reading the pairing code' },
        done: { title: 'Verified the host', detail: 'The pairing code matched' },
        found: { title: 'Verified the host', detail: 'The app trusts its host key already' },
        failed: { title: "Couldn't verify the host", detail: step.problem ?? '' },
      }),
    },
    system: {
      chapter: 'connect',
      name: 'Operating system',
      summaryName: null,
      words: (step) => ({
        pending: { title: 'Check the operating system', detail: '' },
        running: { title: 'Checking the operating system', detail: 'Its architecture, tools and systemd' },
        done: { title: 'Checked the operating system', detail: step.found ?? '' },
        failed: { title: 'The operating system check failed', detail: step.problem ?? '' },
      }),
    },
    node: {
      chapter: 'install',
      name: 'Node.js',
      summaryName: (step) => HostSetupSteps.withVersion('Node.js', step),
      words: (step) => ({
        pending: { title: 'Install Node.js', detail: '' },
        running: { title: HostSetupSteps.withVersion('Installing Node.js', step), detail: HostSetupSteps.downloaded(step) },
        done: { title: HostSetupSteps.withVersion('Installed Node.js', step), detail: "Floqix's own copy, in ~/.floqix" },
        found: { title: HostSetupSteps.withVersion('Node.js', step, 'is already installed'), detail: "Floqix's own copy, in ~/.floqix" },
        failed: { title: "Couldn't install Node.js", detail: step.problem ?? '' },
      }),
    },
    server: {
      chapter: 'install',
      name: 'Host server',
      summaryName: () => 'the host server',
      words: (step) => ({
        pending: { title: 'Install the host server', detail: '' },
        running: { title: 'Installing the host server', detail: 'Sent from this app' },
        done: { title: 'Installed the host server', detail: 'In ~/.floqix' },
        found: { title: 'The host server is already installed', detail: 'In ~/.floqix' },
        failed: { title: "Couldn't install the host server", detail: step.problem ?? '' },
      }),
    },
    claude: {
      chapter: 'install',
      name: 'Claude Code',
      summaryName: (step) => HostSetupSteps.withVersion('Claude Code', step),
      words: (step) => ({
        pending: { title: 'Install Claude Code', detail: '' },
        running: step.checking ? { title: 'Looking for Claude Code', detail: '' } : { title: 'Installing Claude Code', detail: "With Anthropic's installer" },
        done: { title: HostSetupSteps.withVersion('Installed Claude Code', step), detail: 'In ~/.local/bin' },
        found: { title: HostSetupSteps.withVersion('Claude Code', step, 'is already installed'), detail: 'Floqix uses it as it is' },
        failed: { title: "Couldn't install Claude Code", detail: step.problem ?? '' },
      }),
    },
    service: {
      chapter: 'finish',
      name: 'Service',
      summaryName: null,
      words: (step, host) => ({
        pending: { title: 'Start the host server', detail: '' },
        running: { title: 'Starting the host server', detail: 'As a systemd service' },
        done: { title: 'Started the host server', detail: `It also starts each time ${host.address} boots` },
        failed: { title: "Couldn't start the host server", detail: step.problem ?? '' },
      }),
    },
    signin: {
      chapter: 'finish',
      name: 'Sign-in',
      summaryName: null,
      words: (step, host) => ({
        pending: { title: 'Sign in to Claude', detail: '' },
        running: { title: 'Checking whether Claude is signed in', detail: '' },
        needs: { title: `Sign in to Claude on ${host.address}`, detail: '' },
        done: { title: 'Signed in to Claude', detail: step.found === null ? '' : `As ${step.found}` },
      }),
    },
  };

  // The steps the main process runs, in the order it runs them.
  static readonly ORDER: readonly LinuxSetupStepId[] = ['reach', 'verify', 'system', 'node', 'server', 'claude', 'service'];

  // The step named id before it starts.
  static pending<Id extends SetupStepId>(id: Id): Omit<LinuxSetupStep, 'id'> & { id: Id } {
    return { id, state: 'pending', checking: false, version: null, found: null, problem: null, progress: null, size: null, started: null, ended: null, output: [] };
  }

  // Signing in to Claude there, the last step: where the app's sign-in on the host has got to
  // (state, see HostSignIns), or undefined until the host has been added, as there's nothing
  // to sign in on before. It has no time of its own, as it takes as long as the user does.
  static signIn(state: SignInState | undefined): SetupStep {
    const step = { ...HostSetupSteps.pending('signin'), elapsed: 0 };
    if (state === undefined) return step;
    if (state.step === 'checking') return { ...step, state: 'running' };
    if (state.step === 'signed-in') return { ...step, state: 'done', found: state.account ?? null };
    return { ...step, state: 'needs' };
  }

  // steps as they are at seconds after the setup started, each with how long it has taken.
  static at(steps: readonly LinuxSetupStep[], seconds: number): SetupStep[] {
    return steps.map((step) => ({ ...step, elapsed: step.started === null ? 0 : Math.max(0, (step.ended ?? seconds) - step.started) }));
  }

  // A step's line, for the host it sets up, as it is now.
  static title(step: SetupStep, host: LinuxHost) {
    return HostSetupSteps.words(step, host).title;
  }

  // The line under a step's, or beside it: what it found, did or is doing, what keeps it from
  // going on, or what went wrong; empty when there's nothing to say. Reaching the host says
  // what keeps it in its own words, once it has waited a while.
  static detail(step: SetupStep, host: LinuxHost) {
    if (step.state === 'running' && step.id !== 'reach' && step.problem !== null) return step.problem;
    return HostSetupSteps.words(step, host).detail;
  }

  // The chapter a step belongs to.
  static chapterOf(id: SetupStepId) {
    return HostSetupSteps.STEPS[id].chapter;
  }

  // A step's name in a chapter that hasn't started yet, such as "Node.js".
  static nameOf(id: SetupStepId) {
    return HostSetupSteps.STEPS[id].name;
  }

  // What a step installed or found, as a chapter's summary names it, such as "Node.js
  // 24.24.0", or null for a step a summary doesn't name.
  static summaryName(step: SetupStep) {
    return HostSetupSteps.STEPS[step.id].summaryName?.(step) ?? null;
  }

  // Whether a step has output to show, what it ran on the host: once it has started, but for
  // signing in, which goes on in Claude's own pages.
  static hasOutput(step: SetupStep) {
    return step.id !== 'signin' && step.state !== 'pending';
  }

  // Whether a step asks for the command that authorizes the app to be run on the host, once
  // more or at last: once the app has waited a while for the host to respond, as the command
  // says what the host lacks, such as an SSH server; and when the app couldn't verify the
  // host, as when the command hasn't run there yet.
  static asksForAccess(step: SetupStep) {
    return HostSetupSteps.isWaitingLong(step) || (step.id === 'verify' && step.state === 'failed');
  }

  // Whether the app has waited long enough for the host to respond that it should say what
  // may be wrong.
  private static isWaitingLong(step: SetupStep) {
    return step.id === 'reach' && step.state === 'running' && step.elapsed >= HostSetupSteps.WAITING_LONG_S;
  }

  // A step's words as it is now. A state that has no words of its own, as a step can't
  // land in it, takes the step's words for running.
  private static words(step: SetupStep, host: LinuxHost): Words {
    const all = HostSetupSteps.STEPS[step.id].words(step, host);
    return all[step.state] ?? all.running ?? { title: '', detail: '' };
  }

  // what, with the step's version after it once it's known, and then after, if given.
  private static withVersion(what: string, step: SetupStep, after = '') {
    return [what, step.version, after].filter(Boolean).join(' ');
  }

  // How much of a step's download has come, such as "12.4 of 55.8 MB".
  private static downloaded(step: SetupStep) {
    if (step.progress === null || step.size === null) return '';
    const megabytes = step.size / (1024 * 1024);
    return `${(step.progress * megabytes).toFixed(1)} of ${megabytes.toFixed(1)} MB`;
  }
}
