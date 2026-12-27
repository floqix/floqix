import type { TaskStatus } from '../../../../../lib/task-status/taskStatus.ts';

// What happens in a session that can move the status of the task it works on (see
// TaskProgress), each a class of its own: the statuses it moves a task from, each with the
// one it moves it to (moves), leaving any other as it is. Deleting the session isn't one, as
// it leaves the status as it was (see DeletedSessions).
export abstract class TaskEvent {
  protected abstract readonly moves: [from: TaskStatus, to: TaskStatus][];

  // The text of the status a task at the status whose text is status moves to, or undefined
  // when it stays.
  statusAfter(status: string) {
    return this.moves.find(([from]) => from.text === status)?.[1].text;
  }
}
