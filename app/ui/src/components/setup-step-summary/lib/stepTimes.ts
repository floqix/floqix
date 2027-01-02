import { useEffect, useState } from 'react';
import type { SetupStep } from '../../../lib/interfaces/SetupStep.ts';
import { SetupStepStates } from '../../../lib/setup-step-state/setupStepStates.ts';

// How long each step of a list took (see SetupStepSummary), from when it was seen to run to
// when it was seen done, by its ID. Only a step seen to do both has a time: one found already
// done, such as a container that was already here, or done before the list showed, has none,
// and neither has one that's to run again.
export class StepTimes {
  private readonly started = new Map<string, number>();
  private readonly took = new Map<string, number>();

  // The times of steps, for a component that draws again once a step has finished.
  static useStepTimes(steps: SetupStep[]): StepTimes {
    const [times] = useState(() => new StepTimes());
    const [, setFinished] = useState(0);
    const states = steps.map((step) => `${step.id}:${step.state.text}`).join(' ');

    useEffect(() => {
      if (times.record(steps, Date.now())) setFinished((finished) => finished + 1);
    }, [states]);

    return times;
  }

  // Notes, at now in ms, the steps that have started running and those that have finished,
  // and whether any has finished. A step that runs again, as after Try again, starts over.
  record(steps: SetupStep[], now: number) {
    let finished = false;
    for (const step of steps) {
      if (step.state !== SetupStepStates.DONE) this.took.delete(step.id);
      if (step.state === SetupStepStates.RUNNING && !this.started.has(step.id)) this.started.set(step.id, now);
      const start = this.started.get(step.id);
      if (step.state === SetupStepStates.DONE && start !== undefined) {
        this.took.set(step.id, now - start);
        this.started.delete(step.id);
        finished = true;
      }
      if (step.state === SetupStepStates.FAILED || step.state === SetupStepStates.PENDING) this.started.delete(step.id);
    }
    return finished;
  }

  // How long step took, in ms, once it has finished.
  of(step: SetupStep) {
    return step.state === SetupStepStates.DONE ? this.took.get(step.id) : undefined;
  }

  // How long all of steps took between them, in ms, or undefined when none has a time.
  total(steps: SetupStep[]) {
    const times = steps.flatMap((step) => this.of(step) ?? []);
    return times.length === 0 ? undefined : times.reduce((sum, time) => sum + time, 0);
  }

  // A time in ms in a few characters: 0s up to a second, then seconds, then minutes and
  // seconds, such as 1m 5s.
  static words(ms: number) {
    const seconds = Math.round(ms / 1000);
    return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  }
}
