import type { Project, SavedTask, Task } from './bridge.ts';
import { ChangedByClaude } from './claudes-part/changedByClaude.ts';
import { CreatedByClaude } from './claudes-part/createdByClaude.ts';

// How a task's fields read, on the Tasks page and to Claude: its ID, the name of its project,
// the day it was created, Claude's part in what it says, and whether a session is still to
// pick it up. Its status and its priority read as their classes say (see TaskStatuses and
// TaskPriorities).
// Node runs it too, for the main process and the tests, and finds our files by their paths,
// with .ts.
export class TaskFields {
  // The longest name a task takes, in characters, as long as a session's.
  static readonly MAX_NAME = 100;

  // A day as a row says it, in the system's way of writing it: "Dec 18" this year, and
  // "Dec 18, 2025" before.
  private static readonly DAY = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
  private static readonly DAY_AND_YEAR = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  // The ID the app shows for a task, such as T-12, as Linear does for an issue.
  static displayId(task: SavedTask) {
    return `T-${task.id}`;
  }

  // A task as Claude is told of it, by its ID and its name, such as "T-12: Water the
  // tomatoes", or "T-12: New task" for one without a name.
  static idAndName(task: Task) {
    return `${TaskFields.displayId(task)}: ${task.name.trim() || 'New task'}`;
  }

  // The name of the project whose ID is projectId, among projects, or "No project" for none.
  static projectName(projects: Project[], projectId?: number) {
    return projects.find((project) => project.id === projectId)?.name ?? 'No project';
  }

  // The day a task was created, such as "Dec 18", or "Dec 18 by Claude" for one that Claude
  // created.
  static createdLabel(task: Task) {
    const created = new Date(task.createdAt);
    const day = created.getFullYear() === new Date().getFullYear() ? TaskFields.DAY.format(created) : TaskFields.DAY_AND_YEAR.format(created);
    return task.createdBy ? `${day} by Claude` : day;
  }

  // What Claude did to a task that isn't in your words alone, as its page and the message that
  // has Claude start on it say: it created the task, or changed what one of yours says, in the
  // session given as its author (see ClaudesPart). Nothing for a task that only you have
  // written.
  static claudesPart({ createdBy, changedBy }: Task) {
    if (createdBy) return new CreatedByClaude(createdBy);
    return changedBy && new ChangedByClaude(changedBy);
  }

  // Whether you've set task to To do and a session is still to pick it up, as it is then, so
  // that until it does, Claude changes nothing of the task. Once you've deleted its session,
  // none is to.
  static waitsToBePickedUp(task: Task) {
    return task.status === 'todo' && !task.sessionDeleted;
  }
}
