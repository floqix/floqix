// A subagent has started: its task's ID, its type, unless its call named one, and whether it
// runs in the background.
import { SubagentTaskHandler } from '../subagentTaskHandler.main.ts';
import type { SubagentTaskInput } from '../subagentTaskInput.main.ts';
import { SubagentTaskOutput } from '../subagentTaskOutput.main.ts';
import { StartedSubagentTaskInput } from './startedSubagentTaskInput.main.ts';

export class StartedSubagentTaskHandler extends SubagentTaskHandler {
  isMatch(given: SubagentTaskInput) {
    return given.message.subtype === 'task_started';
  }

  handle(given: SubagentTaskInput) {
    const { agent, taskId, type, background } = new StartedSubagentTaskInput(given);
    return new SubagentTaskOutput({
      ...(taskId && { taskId }),
      type: agent.type ?? type,
      ...(background && { background }),
      state: 'working',
    });
  }
}
