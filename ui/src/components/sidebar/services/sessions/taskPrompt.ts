import type { Task } from '../../../../lib/bridge.ts';
import { TaskFields } from '../../../../lib/taskFields.ts';

// The message that asks Claude to pick up a task, which its session's chat sends, and
// shows as one you sent (see taskPromptOf in sessions.ts): the task's ID and name, and
// under them its description. Its tests run it in Node, which finds our files by their
// paths, with .ts.
export class TaskPrompt {
  // The message for task, as you've written it down now, to a session that has worked on
  // it before (again), as when you've set a task back to To do, or to a new one.
  static of(task: Task, again: boolean) {
    const id = TaskFields.displayId(task);
    const ask = again ? `Pick up ${id} again` : `Work on ${id}`;
    const name = task.name.trim();
    const description = task.description.trim();
    return `${ask}${name && `: ${name}`}${description && `\n\n${description}`}`;
  }
}
