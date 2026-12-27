// What changed in a subagent's task, each only when claude says it: its state, when it ended,
// and whether it moved to the background.
import type { AgentDetails } from '../../../../../../../../lib/bridge.ts';
import { TaskStates } from '../../taskStates.main.ts';
import { SubagentTaskInput } from '../subagentTaskInput.main.ts';

export class UpdatedSubagentTaskInput extends SubagentTaskInput {
  readonly state: AgentDetails['state'];
  readonly endedAt: number | undefined;
  readonly background: boolean;

  constructor(given: SubagentTaskInput) {
    super(given.message, given.agent);
    const { message } = given;
    this.state = TaskStates.ofSubagent(message.patch?.status);
    this.endedAt = typeof message.patch?.end_time === 'number' ? message.patch.end_time : undefined;
    this.background = message.patch?.is_backgrounded === true;
  }
}
