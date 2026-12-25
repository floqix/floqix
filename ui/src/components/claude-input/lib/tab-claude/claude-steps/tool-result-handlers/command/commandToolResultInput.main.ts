// A command's result: the ID of its task, when it went on in the background, from the start
// or as it moved there.
import { ToolResultInput } from '../toolResultInput.main.ts';

export class CommandToolResultInput extends ToolResultInput {
  readonly taskId: string | undefined;

  constructor(given: ToolResultInput) {
    super(given.step, given.text, given.details, given.call);
    const taskId = given.details?.backgroundTaskId;
    this.taskId = typeof taskId === 'string' && taskId ? taskId : undefined;
  }
}
