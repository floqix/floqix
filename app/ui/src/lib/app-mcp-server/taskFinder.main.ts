// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: finds the task that Claude calls one of the app's own MCP server's tools for
// (see GetTaskTool, SetTaskStatusTool and UpdateTaskTool): any task on the Tasks page by its
// ID, in any session, or in a session working on a task, that one without its ID.
import type { SavedTasks } from '../../services/session-store/savedTasks.main.ts';
import { SessionTask } from './sessionTask.main.ts';
import { ListTasksTool } from './listTasksTool.main.ts';

export class TaskFinder {
  // The argument that names the task, id, as each tool's inputSchema has it.
  static readonly ID_ARGUMENT = {
    type: 'string',
    description: "The task's ID, such as T-12. In a session that works on a task, leave it out for that task.",
  };

  private readonly tasks: SavedTasks;
  private readonly sessionTask?: SessionTask;

  // Finds any of tasks, for a session that works on sessionTask, when it works on one.
  constructor(tasks: SavedTasks, sessionTask?: SessionTask) {
    this.tasks = tasks;
    this.sessionTask = sessionTask;
  }

  // The task whose ID input, the tool's arguments as Claude wrote them, gives, or the one
  // the session works on when it gives none, as it is now. When there's no such task, it's
  // undefined, and notFound says why.
  find(input: unknown) {
    const id = TaskFinder.idOf(input);
    return id === undefined ? this.sessionTask?.now() : this.tasks.withDisplayId(id);
  }

  // What Claude is told when there's no task to find: none has the ID it gave in input, or
  // it gave none in a session that works on no task, or no longer does.
  notFound(input: unknown) {
    const id = TaskFinder.idOf(input);
    if (id !== undefined) return `No task has the ID ${id}. ${ListTasksTool.NAME} lists them all.`;
    if (this.sessionTask) return SessionTask.GONE;
    return `This session works on no task, so give the ID of the one you mean, such as T-12. ${ListTasksTool.NAME} lists them all.`;
  }

  // The ID in input, or undefined when it gives none.
  private static idOf(input: unknown) {
    const id = typeof input === 'object' && input !== null && 'id' in input ? input.id : undefined;
    return id === undefined || id === null || id === '' ? undefined : String(id);
  }
}
