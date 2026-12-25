// A subagent's task has changed: its state, when it ended, or that it moved to the background.
import { SubagentTaskHandler } from '../subagentTaskHandler.main.ts';
import type { SubagentTaskInput } from '../subagentTaskInput.main.ts';
import { SubagentTaskOutput } from '../subagentTaskOutput.main.ts';
import { UpdatedSubagentTaskInput } from './updatedSubagentTaskInput.main.ts';

export class UpdatedSubagentTaskHandler extends SubagentTaskHandler {
  isMatch(given: SubagentTaskInput) {
    return given.message.subtype === 'task_updated';
  }

  handle(given: SubagentTaskInput) {
    const { agent, state, endedAt, background } = new UpdatedSubagentTaskInput(given);
    return new SubagentTaskOutput({
      state: state ?? agent.state,
      ...(endedAt !== undefined && { endedAt }),
      ...(background && { background }),
    });
  }
}
