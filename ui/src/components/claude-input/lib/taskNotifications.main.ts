// Runs in the main process (see the top of main.ts): which of the commands and subagents
// claude runs in the background have ended without Claude having been told yet, for
// ClaudeInput.main.ts. It needs nothing of Electron's, so the test beside it can load it.
import type { StreamMessage } from './interfaces/StreamMessage.main.ts';

// Follows, from what claude prints (read each message, as ClaudeSteps in
// claudeSteps.main.ts does), the tasks it runs in the background, commands and
// subagents, and which of them have ended without Claude having been told. claude tells
// Claude of each with a message of its own, a task notification: within the turn it
// works on, the next time it asks the model, or else in a turn it starts by itself the
// moment that turn ends, as when the task ended while Claude wrote its answer, or while
// claude waited on a request to the model that then failed. pending() says whether claude
// has one still to tell, and so will start a turn by itself as soon as the one it's on
// ends. clear() forgets them, for when claude starts no such turn after all.
//
// claude says a task runs in the background as it starts (task_started, is_backgrounded)
// or as it moves there (task_updated), and that it has ended with task_notification,
// which it also says of a subagent that ran in the foreground, whose result Claude has
// already, and of a task a subagent started (owned_by_subagent), which that subagent is
// told of. What tells Claude of a task names the task's run (run_id) as its origin: the
// echo of the notification, as claude gives it to Claude within a turn (a user message
// with isReplay), or the result of the turn claude started for it.
//
// One TaskNotifications follows one run of claude.
export class TaskNotifications {
  // The IDs of the tasks running in the background.
  private readonly background = new Set<string>();
  // The runs of the tasks that ended in the background, which Claude hasn't been told of.
  private readonly untold = new Set<string>();

  read(message: StreamMessage) {
    const id = message.task_id;
    if (message.type === 'system' && id) {
      if (message.subtype === 'task_started' && message.is_backgrounded === true) this.background.add(id);
      else if (message.subtype === 'task_updated' && message.patch?.is_backgrounded === true) this.background.add(id);
      else if (message.subtype === 'task_notification' && this.background.delete(id) && message.run_id && !message.owned_by_subagent) {
        this.untold.add(message.run_id);
      }
    }
    const told = message.origin?.kind === 'task-notification' ? message.origin.runId : undefined;
    if (told && ((message.type === 'user' && message.isReplay) || message.type === 'result')) this.untold.delete(told);
  }

  pending() {
    return this.untold.size > 0;
  }

  clear() {
    this.untold.clear();
  }
}
