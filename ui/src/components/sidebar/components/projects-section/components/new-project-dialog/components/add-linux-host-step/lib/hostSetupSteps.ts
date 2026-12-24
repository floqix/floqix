import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

// The steps of setting up a Linux host, in the order they run.
export type SetupStepId = 'reach' | 'verify' | 'system' | 'node' | 'server' | 'claude' | 'signin' | 'service';

// Where a step has got to: not started; under way; done, or found already there, which
// needed nothing done; waiting on the user; done, with something the user should know;
// or stopped on a problem.
export type SetupStepState = 'pending' | 'running' | 'done' | 'found' | 'needs' | 'warning' | 'failed';

// The three chapters a setup is told in (see HostSetupChapters).
export type SetupChapterId = 'connect' | 'install' | 'finish';

// A step's line and the line under it, in one state.
type Words = { title: string; detail: string };

// What the app knows of a step before it runs: its chapter, its name in a chapter's
// summary, the size of what it downloads, and its words in each state it can be in, for
// the host it sets up.
type StepDefinition = {
  chapter: SetupChapterId;
  // What it installs or finds, with its version, as a summary names it, such as "Node.js
  // 24.13.0"; null for a step a summary doesn't name.
  summaryName: ((version: string) => string) | null;
  // Its name in a chapter that hasn't started, which lists what's in it.
  name: string;
  download: { size: number; unit: 'MB' | 'KB' } | null;
  words: (step: SetupStep, host: LinuxHost) => Partial<Record<SetupStepState, Words>>;
};

// The steps of setting up a Linux host, as the app tells them: their order, the chapter
// each belongs to, and their words in each state. The words are the ones the user picked
// in the design review of how setup shows (see AddLinuxHostStep's notes).
export class HostSetupSteps {
  // How long the app waits for the host to answer before it says to run the line there,
  // in seconds: by then, a host that's had the line has answered.
  private static readonly WAITING_LONG_S = 5;

  private static readonly STEPS: Record<SetupStepId, StepDefinition> = {
    reach: {
      chapter: 'connect',
      summaryName: null,
      name: 'Connection',
      download: null,
      words: (step, host) => ({
        pending: { title: `Reach ${host.address}`, detail: '' },
        running: {
          title: `Waiting for ${host.address}`,
          detail: HostSetupSteps.isWaitingLong(step)
            ? `Still waiting. Run the line on ${host.address} if you haven't yet, and check that this computer can reach it on port ${host.port}.`
            : `Connecting on port ${host.port} as ${host.user}`,
        },
        done: { title: `Reached ${host.address}`, detail: `It answered on port ${host.port}` },
        failed: { title: `Couldn't reach ${host.address}`, detail: step.problem ?? '' },
      }),
    },
    verify: {
      chapter: 'connect',
      summaryName: null,
      name: 'Pairing',
      download: null,
      words: (step) => ({
        pending: { title: "Check it's your computer", detail: '' },
        running: { title: "Checking it's your computer", detail: 'Reading the pairing code' },
        done: { title: "Checked it's your computer", detail: 'The pairing code matched' },
        failed: { title: "Couldn't check it's your computer", detail: step.problem ?? '' },
      }),
    },
    system: {
      chapter: 'connect',
      summaryName: null,
      name: 'System',
      download: null,
      words: (step) => ({
        pending: { title: 'Check the system', detail: '' },
        running: { title: 'Checking the system', detail: 'Linux, processor and systemd' },
        done: { title: 'Checked the system', detail: step.found ?? '' },
        failed: { title: "Couldn't check the system", detail: step.problem ?? '' },
      }),
    },
    node: {
      chapter: 'install',
      summaryName: (version) => `Node.js ${version}`,
      name: 'Node.js',
      download: { size: 29.8, unit: 'MB' },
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
      summaryName: (version) => `the host server ${version}`,
      name: 'Host server',
      download: { size: 96, unit: 'KB' },
      words: (step) => ({
        pending: { title: 'Install the host server', detail: '' },
        running: { title: HostSetupSteps.withVersion('Installing the host server', step), detail: HostSetupSteps.downloaded(step) },
        done: { title: HostSetupSteps.withVersion('Installed the host server', step), detail: 'In ~/.floqix' },
        found: { title: HostSetupSteps.withVersion('The host server', step, 'is already installed'), detail: 'In ~/.floqix' },
        failed: { title: "Couldn't install the host server", detail: step.problem ?? '' },
      }),
    },
    claude: {
      chapter: 'install',
      summaryName: (version) => `Claude Code ${version}`,
      name: 'Claude Code',
      download: null,
      words: (step) => ({
        pending: { title: 'Install Claude Code', detail: '' },
        running: step.checking ? { title: 'Looking for Claude Code', detail: '' } : { title: 'Installing Claude Code', detail: "With Anthropic's installer" },
        done: { title: HostSetupSteps.withVersion('Installed Claude Code', step), detail: 'In ~/.local/bin' },
        found: { title: HostSetupSteps.withVersion('Claude Code', step, 'is already installed'), detail: 'Floqix uses it as it is' },
        failed: { title: "Couldn't install Claude Code", detail: step.problem ?? '' },
      }),
    },
    signin: {
      chapter: 'finish',
      summaryName: null,
      name: 'Sign-in',
      download: null,
      words: (step, host) => ({
        pending: { title: 'Sign Claude in', detail: '' },
        running: { title: "Checking Claude's sign-in", detail: '' },
        needs: {
          title: `Sign Claude in on ${host.address}`,
          detail: "Run claude there and follow its sign-in. The app carries on by itself once you're signed in.",
        },
        done: { title: 'Claude is signed in', detail: 'With your Claude account' },
        found: { title: 'Claude is already signed in', detail: 'With your Claude account' },
        failed: { title: "Couldn't check Claude's sign-in", detail: step.problem ?? '' },
      }),
    },
    service: {
      chapter: 'finish',
      summaryName: null,
      name: 'Start by itself',
      download: null,
      words: (step, host) => ({
        pending: { title: 'Make the server start by itself', detail: '' },
        running: { title: 'Making the server start by itself', detail: `A systemd service for ${host.user}` },
        done: { title: 'The server starts by itself', detail: `Now, and each time ${host.address} starts` },
        warning: { title: 'The server runs until you log out', detail: `To keep it running after you log out of ${host.address}, run this there:` },
        failed: { title: "Couldn't make the server start by itself", detail: step.problem ?? '' },
      }),
    },
  };

  // Every step, in the order it runs.
  static readonly ORDER: readonly SetupStepId[] = ['reach', 'verify', 'system', 'node', 'server', 'claude', 'signin', 'service'];

  // A step's line, for the host it sets up, as it is now.
  static title(step: SetupStep, host: LinuxHost) {
    return HostSetupSteps.words(step, host).title;
  }

  // The line under a step's, or beside it: what it found, did or is doing, or what went
  // wrong; empty when there's nothing to say.
  static detail(step: SetupStep, host: LinuxHost) {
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

  // What a step installed or found, with its version, as a chapter's summary names it,
  // such as "Node.js 24.13.0", or null for a step a summary doesn't name.
  static summaryName(step: SetupStep) {
    const name = HostSetupSteps.STEPS[step.id].summaryName;
    return name && step.version ? name(step.version) : null;
  }

  // The command a step asks the user to run on the host, or null: claude, to sign Claude
  // in, while the sign-in waits on them, and the one that keeps the server running after
  // they log out, when it can't do that itself.
  static command(step: SetupStep, host: LinuxHost) {
    if (step.id === 'signin' && step.state === 'needs') return 'claude';
    if (step.id === 'service' && step.state === 'warning') return `sudo loginctl enable-linger ${host.user}`;
    return null;
  }

  // Whether the app has waited long enough for the host to answer that it should say to
  // run the line there.
  static isWaitingLong(step: SetupStep) {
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

  // How much of a step's download has come, such as "12.4 of 29.8 MB".
  private static downloaded(step: SetupStep) {
    const download = HostSetupSteps.STEPS[step.id].download;
    if (!download || step.progress === null) return '';
    const got = step.progress * download.size;
    return download.unit === 'MB' ? `${got.toFixed(1)} of ${download.size} MB` : `${Math.round(got)} of ${download.size} KB`;
  }
}
