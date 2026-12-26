// What Claude started the subagent for.
import { ToolTitleInput } from '../toolTitleInput.ts';

export class AgentToolTitleInput extends ToolTitleInput {
  readonly description: string | undefined;

  constructor(given: ToolTitleInput) {
    super(given.step);
    this.description = given.text('description');
  }
}
