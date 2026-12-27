// What a subagent is doing now, in claude's words.
import { SubagentTaskInput } from '../subagentTaskInput.main.ts';

export class ProgressSubagentTaskInput extends SubagentTaskInput {
  readonly description: string | undefined;

  constructor(given: SubagentTaskInput) {
    super(given.message, given.agent);
    const { message } = given;
    this.description = message.description;
  }
}
