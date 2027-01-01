import type { Task } from '../../../../lib/bridge.ts';

// The tasks that Claude starts on once some have been changed (see changeTasks in sessions.ts).
// Its tests run it in Node, which finds our files by their paths, with .ts.
export class TasksToStart {
  // The tasks Claude starts on, of those with the IDs ids, which a change (changes) leaves
  // as they are in after, from how they were before it (before), in the same order: each
  // that it set to To do, and each at To do already that it put in another project, where
  // another session picks the task up. One that was at To do and stays in its project has
  // its session already, unless you've deleted that: then only picking To do again starts
  // it, and not putting it in another project, as Claude would start on it unasked.
  static of(before: Task[], after: Task[], ids: number[], changes: Partial<Task>): Task[] {
    return after.filter(({ id, status, projectId }, index) => {
      const was = before[index];
      if (!ids.includes(id) || status !== 'todo') return false;
      if (was.status !== 'todo') return true;
      return was.sessionDeleted ? changes.status === 'todo' : was.projectId !== projectId;
    });
  }
}
