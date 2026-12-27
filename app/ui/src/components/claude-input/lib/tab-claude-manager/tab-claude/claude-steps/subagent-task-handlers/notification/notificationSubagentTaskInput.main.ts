// How a subagent ended, when claude says it in a way the app knows.
import type { AgentDetails } from '../../../../../../../../lib/bridge.ts';
import { TaskStates } from '../../taskStates.main.ts';
import { SubagentTaskInput } from '../subagentTaskInput.main.ts';

export class NotificationSubagentTaskInput extends SubagentTaskInput {
  readonly state: AgentDetails['state'];

  constructor(given: SubagentTaskInput) {
    super(given.message, given.agent);
    const { message } = given;
    this.state = TaskStates.ofSubagent(message.status);
  }
}
