import { useEffect, useState } from 'react';
import type { InstallStage, SignInState } from './bridge.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

// The steps of installing Claude Code on a container or an SSH host, as Add a container, Add a
// host and the sign-in panel show them, from where its sign-in has got to (see ClaudeSignIn):
// looking for claude there, then the installer's three stages (see InstallStage), as the host
// server reports them. Where Claude Code turns out to be there already, the look is the only
// step, and where claude there couldn't answer, the look is the step that fails, saying why.
// The sign-in moves on to asking claude whether it's signed in once the install has finished,
// so what tells an install that finished from none at all is whether one was seen (ran).
export class InstallSteps {
  private static readonly STAGES: InstallStage[] = ['installer', 'claude-code', 'set-up'];

  // Each stage's line before it starts, while it runs and once it's done, and the command it
  // runs, where it runs one of its own.
  private static readonly WORDS: Record<InstallStage, { pending: string; running: string; done: string; command?: string }> = {
    installer: {
      pending: "Download Anthropic's installer",
      running: "Downloading Anthropic's installer",
      done: "Downloaded Anthropic's installer",
      command: 'curl -fsSL https://claude.ai/install.sh',
    },
    'claude-code': {
      pending: 'Download Claude Code and verify its checksum',
      running: 'Downloading Claude Code and verifying its checksum',
      done: 'Downloaded Claude Code and verified its checksum',
    },
    'set-up': { pending: 'Set up the claude command', running: 'Setting up the claude command', done: 'Set up the claude command', command: 'claude install' },
  };

  private static readonly LOOK = 'claude auth status';

  // The steps for a host's sign-in (state), for a component that follows it as it goes, which
  // remembers that it saw an install, so its steps stay done once it has finished.
  static useInstallSteps(state: SignInState | undefined): SetupStep[] {
    const [ran, setRan] = useState(false);

    useEffect(() => {
      if (state?.step === 'installing') setRan(true);
    }, [state?.step]);

    return InstallSteps.of(state, ran || state?.step === 'installing');
  }

  // The steps for a host's sign-in (state), undefined while there's no host yet, where an
  // install was seen (ran), or not.
  static of(state: SignInState | undefined, ran: boolean): SetupStep[] {
    const look = InstallSteps.look(state, ran);
    if (look.state === 'found') return [look];
    return [look, ...InstallSteps.STAGES.map((stage) => InstallSteps.stage(stage, state, ran))];
  }

  // Whether every step is done, so Claude Code is there.
  static installed(steps: SetupStep[]) {
    return steps.every((step) => step.state === 'done' || step.state === 'found');
  }

  private static look(state: SignInState | undefined, ran: boolean): SetupStep {
    const step = { id: 'look', command: InstallSteps.LOOK };
    if (state === undefined) return { ...step, state: 'pending', title: 'Look for Claude Code' };
    if (state.step === 'installing' || state.step === 'not-installed' || ran) return { ...step, state: 'done', title: 'Looked for Claude Code', detail: 'Not installed yet' };
    if (state.step === 'checking') return { ...step, state: 'running', title: 'Looking for Claude Code' };
    if (state.step === 'signed-out' && state.unanswered) return { ...step, state: 'failed', title: InstallSteps.failedTitle(state.problem) };
    return { ...step, state: 'found', title: 'Claude Code is already installed' };
  }

  private static stage(stage: InstallStage, state: SignInState | undefined, ran: boolean): SetupStep {
    const words = InstallSteps.WORDS[stage];
    const step = { id: stage, command: words.command };
    const at = InstallSteps.STAGES.indexOf(stage);
    if (state?.step === 'installing') {
      const now = InstallSteps.STAGES.indexOf(state.stage);
      if (at < now) return { ...step, state: 'done', title: words.done };
      return at === now ? { ...step, state: 'running', title: words.running } : { ...step, state: 'pending', title: words.pending };
    }
    if (state?.step === 'not-installed' && state.problem) {
      const failed = InstallSteps.STAGES.indexOf(state.failedAt ?? 'installer');
      if (at < failed) return { ...step, state: 'done', title: words.done };
      return at === failed ? { ...step, state: 'failed', title: InstallSteps.failedTitle(state.problem) } : { ...step, state: 'pending', title: words.pending };
    }
    if (ran && state?.step !== 'not-installed') return { ...step, state: 'done', title: words.done };
    return { ...step, state: 'pending', title: words.pending };
  }

  // A failed step's line: why it failed (problem), without its full stop, as a line has none.
  private static failedTitle(problem: string) {
    return problem.replace(/\.$/, '');
  }
}
