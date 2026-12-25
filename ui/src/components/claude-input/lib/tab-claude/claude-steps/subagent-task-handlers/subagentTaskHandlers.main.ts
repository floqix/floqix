// Runs in the main process (see the top of main.ts): what claude says of a subagent's task as
// it works changes in the subagent's details (see AgentDetails), each message with a handler
// in a folder of its own, named for the end of its subtype.
import { NotificationSubagentTaskHandler } from './notification/notificationSubagentTaskHandler.main.ts';
import { ProgressSubagentTaskHandler } from './progress/progressSubagentTaskHandler.main.ts';
import { StartedSubagentTaskHandler } from './started/startedSubagentTaskHandler.main.ts';
import type { SubagentTaskHandler } from './subagentTaskHandler.main.ts';
import type { SubagentTaskInput } from './subagentTaskInput.main.ts';
import type { SubagentTaskOutput } from './subagentTaskOutput.main.ts';
import { UpdatedSubagentTaskHandler } from './updated/updatedSubagentTaskHandler.main.ts';

export class SubagentTaskHandlers {
  private static readonly HANDLERS: SubagentTaskHandler[] = [
    new StartedSubagentTaskHandler(),
    new ProgressSubagentTaskHandler(),
    new UpdatedSubagentTaskHandler(),
    new NotificationSubagentTaskHandler(),
  ];

  // What given changes, or undefined when it's a message the app doesn't know.
  static handle(given: SubagentTaskInput): SubagentTaskOutput | undefined {
    for (const handler of SubagentTaskHandlers.HANDLERS) {
      if (handler.isMatch(given)) return handler.handle(given);
    }
    return undefined;
  }
}
