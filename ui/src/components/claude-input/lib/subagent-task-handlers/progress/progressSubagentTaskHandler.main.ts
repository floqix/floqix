// A subagent works on: what it's doing now, when claude says.
import { SubagentTaskHandler } from '../subagentTaskHandler.main.ts';
import type { SubagentTaskInput } from '../subagentTaskInput.main.ts';
import { SubagentTaskOutput } from '../subagentTaskOutput.main.ts';
import { ProgressSubagentTaskInput } from './progressSubagentTaskInput.main.ts';

export class ProgressSubagentTaskHandler extends SubagentTaskHandler {
  isMatch(given: SubagentTaskInput) {
    return given.message.subtype === 'task_progress';
  }

  handle(given: SubagentTaskInput) {
    const { description } = new ProgressSubagentTaskInput(given);
    return new SubagentTaskOutput(description ? { activity: description } : {});
  }
}
