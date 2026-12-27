// A command, and the description Claude gave it.
import { StepLabelInput } from '../stepLabelInput.ts';

export class CommandStepLabelInput extends StepLabelInput {
  readonly description?: string;
  readonly command?: string;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.description = given.text('description');
    this.command = given.text('command');
  }
}
