// The base class of what carries out one of the steps of a Linux host's setup (see
// SetupStepHandlers).
import type { SetupStepInput } from './setupStepInput.main.ts';
import type { SetupStepOutput } from './setupStepOutput.main.ts';

export abstract class SetupStepHandler {
  // Whether given is this step.
  abstract isMatch(given: SetupStepInput): boolean;

  // Runs the step, once isMatch has said that given is it, or rejects with a SetupFailure
  // that says why it can't.
  abstract handle(given: SetupStepInput): Promise<SetupStepOutput>;
}
