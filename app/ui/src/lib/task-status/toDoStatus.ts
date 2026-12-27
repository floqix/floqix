import { TaskStatus } from './taskStatus.ts';

// A task set to To do, which has Claude pick it up in a session of its own (see taskId in Tab).
export class ToDoStatus extends TaskStatus {
  readonly text = 'todo';
  readonly label = 'To do';
}
