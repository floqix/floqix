// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that Claude reads a task with, as you last changed it: any task on
// the Tasks page by its ID, in any session (see ListTasksTool), or in a session working on
// a task, that one without its ID, so Claude knows where it stands, and what it asks.
import type { SavedTasks } from '../savedTasks.main.ts';
import type { SessionTask } from '../sessionTask.main.ts';
import { TaskFields } from '../taskFields.ts';
import type { AppMcpTool } from './interfaces/AppMcpTool.main.ts';
import { TaskFinder } from './taskFinder.main.ts';

export class GetTaskTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'get_task';

  // What Claude reads of when to call the tool, which the Skills page shows too.
  static readonly DESCRIPTION =
    "Reads a task on the user's Tasks page in Floqix, as the page has it now: its ID, name, status, priority, project and description. The user can change any of them while you work, so read it again whenever you need to know where the task stands or what it asks.";

  // The tool, as the server gives it to claude (see ReportArtifactTool, whose _meta says
  // why it's loaded from the start).
  private static readonly DEFINITION = {
    name: GetTaskTool.NAME,
    annotations: { title: 'Read a task', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    description: GetTaskTool.DESCRIPTION,
    inputSchema: { type: 'object', properties: { id: TaskFinder.ID_ARGUMENT } },
  };

  readonly name = GetTaskTool.NAME;
  readonly definition = GetTaskTool.DEFINITION;
  private readonly tasks: SavedTasks;
  private readonly finder: TaskFinder;

  // The tool for a session that reads any of tasks, and works on sessionTask, when it works
  // on one.
  constructor(tasks: SavedTasks, sessionTask?: SessionTask) {
    this.tasks = tasks;
    this.finder = new TaskFinder(tasks, sessionTask);
  }

  // The task Claude asks for (input), as it is now: a field to a line, by the names the
  // Tasks page shows, and then its description.
  call(input: unknown) {
    const task = this.finder.find(input);
    if (!task) return { text: this.finder.notFound(input), isError: true };
    const fields = [
      TaskFields.idAndName(task),
      `Status: ${TaskFields.statusLabel(task.status)}`,
      `Priority: ${TaskFields.priorityLabel(task.priority)}`,
      `Project: ${TaskFields.projectName(task.projectId, this.tasks.projects())}`,
    ];
    return { text: `${fields.join('\n')}\n\n${task.description.trim() || 'It has no description.'}` };
  }
}
