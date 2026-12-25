// A subagent has ended, which is the last claude says of it: how, and when, unless claude has
// said when already.
import { SubagentTaskHandler } from '../subagentTaskHandler.main.ts';
import type { SubagentTaskInput } from '../subagentTaskInput.main.ts';
import { SubagentTaskOutput } from '../subagentTaskOutput.main.ts';
import { NotificationSubagentTaskInput } from './notificationSubagentTaskInput.main.ts';

export class NotificationSubagentTaskHandler extends SubagentTaskHandler {
  isMatch(given: SubagentTaskInput) {
    return given.message.subtype === 'task_notification';
  }

  handle(given: SubagentTaskInput) {
    const { agent, state } = new NotificationSubagentTaskInput(given);
    return new SubagentTaskOutput({ state: state ?? agent.state, endedAt: agent.endedAt ?? Date.now() }, true);
  }
}
