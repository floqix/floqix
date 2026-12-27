// A subagent's start: its task's ID, its type, and whether it runs in the background.
import { SubagentTaskInput } from '../subagentTaskInput.main.ts';

export class StartedSubagentTaskInput extends SubagentTaskInput {
  readonly taskId: string | undefined;
  readonly type: string | undefined;
  readonly background: boolean;

  constructor(given: SubagentTaskInput) {
    super(given.message, given.agent);
    const { message } = given;
    this.taskId = message.task_id;
    this.type = message.subagent_type;
    this.background = message.is_backgrounded === true;
  }
}
