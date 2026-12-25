// What Claude searches for.
import { StepLabelInput } from '../stepLabelInput.ts';

export class GrepStepLabelInput extends StepLabelInput {
  readonly pattern: string | undefined;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.pattern = given.text('pattern');
  }
}
