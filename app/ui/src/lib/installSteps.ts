import { useEffect, useState } from 'react';
import type { SignInState } from './bridge.ts';
import type { InstallStage } from './install-stage/installStage.ts';
import { InstallStages } from './install-stage/installStages.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';
import { SetupStepStates } from './setup-step-state/setupStepStates.ts';

// The steps of installing Claude Code on a container or an SSH host, as Add a container, Add a
// host and the sign-in panel show them, from where its sign-in has got to (see ClaudeSignIn):
// looking for claude there, then the installer's three stages (see InstallStage), as the host
// server reports them. Where Claude Code turns out to be there already, the look is the only
// step, and where claude there couldn't answer, the look is the step that fails, saying why.
// The sign-in moves on to asking claude whether it's signed in once the install has finished,
// so what tells an install that finished from none at all is whether one was seen (ran).
export class InstallSteps {
  private static readonly LOOK = 'claude auth status';

  // The steps for a host's sign-in (state), for a component that follows it as it goes, which
  // remembers that it saw an install, so its steps stay done once it has finished, for as long
  // as it's connected to the host.
  static useInstallSteps(state?: SignInState): SetupStep[] {
    const [ran, setRan] = useState(false);

    useEffect(() => {
      if (state?.step === 'installing') setRan(true);
      if (state === undefined) setRan(false);
    }, [state?.step]);

    return InstallSteps.of(ran || state?.step === 'installing', state);
  }

  // The steps for a host's sign-in (state), undefined while there's no host yet, where an
  // install was seen (ran), or not.
  static of(ran: boolean, state?: SignInState): SetupStep[] {
    const look = InstallSteps.look(ran, state);
    if (look.state === SetupStepStates.FOUND) return [look];
    return [look, ...InstallStages.ALL.map((stage) => InstallSteps.stage(stage, ran, state))];
  }

  // Whether every step is done, so Claude Code is there.
  static installed(steps: SetupStep[]) {
    return steps.every((step) => step.state === SetupStepStates.DONE || step.state === SetupStepStates.FOUND);
  }

  private static look(ran: boolean, state?: SignInState): SetupStep {
    const step = { id: 'look', command: InstallSteps.LOOK };
    if (state === undefined) return { ...step, state: SetupStepStates.PENDING, title: 'Look for Claude Code' };
    if (state.step === 'installing' || state.step === 'not-installed' || ran) return { ...step, state: SetupStepStates.DONE, title: 'Looked for Claude Code', detail: 'Not installed yet' };
    if (state.step === 'checking') return { ...step, state: SetupStepStates.RUNNING, title: 'Looking for Claude Code' };
    if (state.step === 'signed-out' && state.unanswered && state.problem) return { ...step, state: SetupStepStates.FAILED, title: InstallSteps.failedTitle(state.problem) };
    return { ...step, state: SetupStepStates.FOUND, title: 'Claude Code is already installed' };
  }

  private static stage(stage: InstallStage, ran: boolean, state?: SignInState): SetupStep {
    const step = { id: stage.text, command: stage.command };
    const at = InstallStages.ALL.indexOf(stage);
    if (state?.step === 'installing') {
      const now = InstallStages.ALL.indexOf(InstallStages.of(state.stage ?? ''));
      if (at < now) return { ...step, state: SetupStepStates.DONE, title: stage.done };
      return at === now ? { ...step, state: SetupStepStates.RUNNING, title: stage.running } : { ...step, state: SetupStepStates.PENDING, title: stage.pending };
    }
    if (state?.step === 'not-installed' && state.problem) {
      const failed = InstallStages.ALL.indexOf(InstallStages.of(state.failedAt ?? ''));
      if (at < failed) return { ...step, state: SetupStepStates.DONE, title: stage.done };
      return at === failed ? { ...step, state: SetupStepStates.FAILED, title: InstallSteps.failedTitle(state.problem) } : { ...step, state: SetupStepStates.PENDING, title: stage.pending };
    }
    if (ran && state !== undefined && state.step !== 'not-installed') return { ...step, state: SetupStepStates.DONE, title: stage.done };
    return { ...step, state: SetupStepStates.PENDING, title: stage.pending };
  }

  // A failed step's line: why it failed (problem), without its full stop, as a line has none.
  private static failedTitle(problem: string) {
    return problem.replace(/\.$/, '');
  }
}
