// What Claude searches the web for.
import { StepLabelInput } from '../stepLabelInput.ts';

export class WebSearchStepLabelInput extends StepLabelInput {
  readonly query?: string;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.query = given.text('query');
  }
}
