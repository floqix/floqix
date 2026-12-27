// The pattern the files' names match.
import { StepLabelInput } from '../stepLabelInput.ts';

export class GlobStepLabelInput extends StepLabelInput {
  readonly pattern?: string;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.pattern = given.text('pattern');
  }
}
