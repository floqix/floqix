// What Claude searches for.
import { StepLabelInput } from '../stepLabelInput.ts';

export class GrepStepLabelInput extends StepLabelInput {
  readonly pattern?: string;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.pattern = given.text('pattern');
  }
}
