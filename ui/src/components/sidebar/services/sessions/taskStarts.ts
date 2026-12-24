import type { Task } from '../../../../lib/bridge.ts';

// Which tasks a change to them has Claude start on (see changeTasks in sessions.ts). Its
// tests run it in Node, which finds our files by their paths, with .ts.
export class TaskStarts {
  // The tasks Claude starts on, of those a change leaves (after), from how they were before
  // it (before), in the same order: each that it set to To do, and each at To do already
  // that it put in another project, where another session picks the task up. One that was at
  // To do and stays in its project has its session already.
  static of(before: Task[], after: Task[]): Task[] {
    return after.filter(({ status, projectId }, index) => {
      const was = before[index];
      return status === 'todo' && (was.status !== 'todo' || was.projectId !== projectId);
    });
  }
}
