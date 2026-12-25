// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that Claude reads a task with, as you last changed it: any task on
// the Tasks page by its ID, in any session (see ListTasksTool), or in a session working on
// a task, that one without its ID, so Claude knows where it stands, and what it asks.
import type { SavedTasks } from '../savedTasks.main.ts';
import { SessionTask } from '../sessionTask.main.ts';
import { TaskFields } from '../taskFields.ts';
import type { AppMcpTool } from './AppMcpTool.main.ts';
import { ListTasksTool } from './listTasksTool.main.ts';

export class GetTaskTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'get_task';

  // The tool, as the server gives it to claude (see ReportArtifactTool, whose _meta says
  // why it's loaded from the start).
  private static readonly DEFINITION = {
    name: GetTaskTool.NAME,
    annotations: { title: 'Read a task', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    description:
      "Reads a task on the user's Tasks page in Floqix, as the page has it now: its ID, name, status, priority, project and description. The user can change any of them while you work, so read it again whenever you need to know where the task stands or what it asks.",
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: "The task's ID, such as T-12. In a session that works on a task, leave it out to read that task." },
      },
    },
  };

  readonly name = GetTaskTool.NAME;
  readonly definition = GetTaskTool.DEFINITION;
  private readonly tasks: SavedTasks;
  private readonly sessionTask: SessionTask | undefined;

  // The tool for a session that reads any of tasks, and works on sessionTask, when it works
  // on one.
  constructor(tasks: SavedTasks, sessionTask?: SessionTask) {
    this.tasks = tasks;
    this.sessionTask = sessionTask;
  }

  // The task whose ID Claude gives (input), or the one the session works on when it gives
  // none, as it is now: a field to a line, by the names the Tasks page shows, and then its
  // description.
  call(input: unknown) {
    const id = GetTaskTool.idOf(input);
    const task = id === undefined ? this.sessionTask?.now() : this.tasks.withDisplayId(id);
    if (!task) return { text: this.notFound(id), isError: true };
    const fields = [
      TaskFields.idAndName(task),
      `Status: ${TaskFields.statusLabel(task.status)}`,
      `Priority: ${TaskFields.priorityLabel(task.priority)}`,
      `Project: ${TaskFields.projectName(task.projectId, this.tasks.projects())}`,
    ];
    return { text: `${fields.join('\n')}\n\n${task.description.trim() || 'It has no description.'}` };
  }

  // What Claude is told when there's no task to read: none has the ID it gave (id), or it
  // gave none in a session that works on no task, or no longer does.
  private notFound(id: string | undefined) {
    if (id !== undefined) return `No task has the ID ${id}. ${ListTasksTool.NAME} lists them all.`;
    if (this.sessionTask) return SessionTask.GONE;
    return `This session works on no task, so give the ID of the one to read, such as T-12. ${ListTasksTool.NAME} lists them all.`;
  }

  // The ID in input, the tool's arguments as Claude wrote them, or undefined when it gives
  // none.
  private static idOf(input: unknown) {
    const id = typeof input === 'object' && input !== null && 'id' in input ? input.id : undefined;
    return id === undefined || id === null || id === '' ? undefined : String(id);
  }
}
