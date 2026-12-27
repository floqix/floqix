import type { Tab, Task } from './bridge.ts';

// What setting a task to To do has Claude do, in the words the Tasks page and a task's page
// say it in before you do: under To do in the menu of a task's statuses (see StatusMenu),
// and in the tooltip of Start, which sets the task to To do (startTooltip). Its tests run it
// in Node, which finds our files by their paths, with .ts.
export class ToDoNote {
  // The note for a task (task) and the session that works on it (session), if one does, as
  // Sessions has Claude pick it up: in that session, unless you've put the task in another
  // project since, and otherwise in a new one.
  static of(task: Task, session?: Tab) {
    if (!session || session.projectId !== task.projectId) return 'Claude starts on it in a new session';
    return session.lastMessageAt === undefined ? 'Claude starts on it in its session' : 'Claude picks it up again in its session';
  }

  // The note for the tasks selected (tasks), of which there may be only one, each with the
  // session that sessionOf finds for it: its tab, or none, as find gives.
  static ofAll(tasks: Task[], sessionOf: (task: Task) => ReturnType<Tab[]['find']>) {
    const [first, ...others] = tasks;
    return first && others.length === 0 ? ToDoNote.of(first, sessionOf(first)) : 'Claude starts on each in its own session';
  }

  // The tooltip of a task's Start, from the task's note.
  static startTooltip(note: string) {
    return `Sets it to To do, and ${note}`;
  }
}
