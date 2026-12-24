import type { Task } from '@/lib/bridge';

// Whose turn it is on a task: its heading on the Tasks page (label), the statuses whose
// tasks go under it, and the one whose icon it takes (icon).
export type TaskTurn = { label: string; icon: Task['status']; statuses: Task['status'][] };

// The sections of option D's Tasks page, in the order a task goes through them: not
// started yet, with Claude, waiting on you, and done.
export class TaskTurns {
  static readonly NOT_STARTED: TaskTurn = { label: 'Not started', icon: 'none', statuses: ['none'] };
  static readonly WITH_CLAUDE: TaskTurn = { label: 'With Claude', icon: 'doing', statuses: ['todo', 'doing'] };
  static readonly WAITING_ON_YOU: TaskTurn = { label: 'Waiting on you', icon: 'input', statuses: ['blocked', 'input', 'review'] };
  static readonly DONE: TaskTurn = { label: 'Done', icon: 'done', statuses: ['done'] };

  private static readonly ALL = [TaskTurns.NOT_STARTED, TaskTurns.WITH_CLAUDE, TaskTurns.WAITING_ON_YOU, TaskTurns.DONE];

  // The tasks, each under its section. A section with none in it is left out, but for With
  // Claude, which then says how a task gets there.
  static grouped(tasks: Task[]) {
    return TaskTurns.ALL.map((turn) => ({ turn, tasks: tasks.filter((task) => turn.statuses.includes(task.status)) })).filter(
      (group) => group.turn === TaskTurns.WITH_CLAUDE || group.tasks.length > 0,
    );
  }
}
