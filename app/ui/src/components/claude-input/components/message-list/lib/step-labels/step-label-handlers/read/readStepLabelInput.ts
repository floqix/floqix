// The file Claude reads.
import { StepLabelInput } from '../stepLabelInput.ts';

export class ReadStepLabelInput extends StepLabelInput {
  readonly file?: string;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.file = given.text('file_path') ?? given.text('path');
  }
}
