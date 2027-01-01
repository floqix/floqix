import type { Task } from '../../../../lib/bridge.ts';
import { TaskFields } from '../../../../lib/task-fields/taskFields.ts';
import type { PromptedSession } from './interfaces/PromptedSession.ts';

// The message that asks Claude to pick up a task, which its session's chat sends, and
// shows as one you sent (see taskPromptOf in sessions.ts): the task's ID and name, and
// under them its description. One that Claude created in another session, or changed there,
// says so before the description, with that session's title, as Claude would otherwise take its
// words for yours.
// Its tests run it in Node, which finds our files by their paths, with .ts.
export class TaskPrompt {
  // The message for task, as it's written down now, to the session that picks it up
  // (session): a new one, or one that has worked on it before, as when you've set the task back
  // to To do. That one's own Claude knows what it changed of the task.
  static of(task: Task, session: PromptedSession) {
    const id = TaskFields.displayId(task);
    const ask = session.lastMessageAt === undefined ? `Work on ${id}` : `Pick up ${id} again`;
    const name = task.name.trim();
    const claudesPart = TaskFields.claudesPart(task);
    const origin = claudesPart && claudesPart.author.tabId !== session.id ? `Claude ${claudesPart.did} this task in another session: ${claudesPart.author.title}` : '';
    const description = task.description.trim();
    return [`${ask}${name && `: ${name}`}`, origin, description].filter((part) => part !== '').join('\n\n');
  }
}
