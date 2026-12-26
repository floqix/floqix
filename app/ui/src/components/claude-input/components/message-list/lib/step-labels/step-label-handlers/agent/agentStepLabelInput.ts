// What Claude started the subagent for.
import { StepLabelInput } from '../stepLabelInput.ts';

export class AgentStepLabelInput extends StepLabelInput {
  readonly description: string | undefined;

  constructor(given: StepLabelInput) {
    super(given.step);
    this.description = given.text('description');
  }
}
