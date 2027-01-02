// How a subagent ended, when claude says it in a way the app knows.
import { TaskStates } from '../../taskStates.main.ts';
import { SubagentTaskInput } from '../subagentTaskInput.main.ts';

export class NotificationSubagentTaskInput extends SubagentTaskInput {
  readonly state?: string;

  constructor(given: SubagentTaskInput) {
    super(given.message, given.agent);
    const { message } = given;
    this.state = TaskStates.ofSubagent(message.status);
  }
}
