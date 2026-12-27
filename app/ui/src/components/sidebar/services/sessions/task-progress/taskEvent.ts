import type { Task } from '../../../../../lib/bridge.ts';

// What happens in a session that can move the status of the task it works on (see
// TaskProgress), each a class of its own: the status it moves a task at each status to
// (moves), leaving those it has none for as they are. Deleting the session isn't one, as it
// leaves the status as it was (see DeletedSessions).
export abstract class TaskEvent {
  protected abstract readonly moves: Map<Task['status'], Task['status']>;

  // The status a task at status moves to, or undefined when it stays.
  statusAfter(status: Task['status']) {
    return this.moves.get(status);
  }
}
