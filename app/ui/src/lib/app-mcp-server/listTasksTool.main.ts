// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that the Claude of any session lists the tasks on the Tasks page
// with, whichever sessions work on them, so you can ask it about them, or name one, and it
// finds the ID to read that one with (see GetTaskTool).
import type { SavedTasks } from '../../services/session-store/savedTasks.main.ts';
import { TaskFields } from '../task-fields/taskFields.ts';
import { TaskPriorities } from '../task-priority/taskPriorities.ts';
import { TaskStatuses } from '../task-status/taskStatuses.ts';
import type { AppMcpTool } from './interfaces/AppMcpTool.main.ts';

export class ListTasksTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'list_tasks';

  // What Claude reads of what the tool lists, which the Skills page shows too. It says that
  // these aren't Claude's todos, as Claude Code calls those tasks too, and has a tool of its
  // own that lists them.
  static readonly DESCRIPTION =
    "Lists every task on the user's Tasks page in Floqix, the app you run in, in the order they keep them, each with its ID, name, status, priority and project. These are the tasks they write down for Claude, as tickets, in all their projects, not your own todos.";

  // The tool, as the server gives it to claude (see ReportArtifactTool, whose _meta says
  // why it's loaded from the start).
  private static readonly DEFINITION = {
    name: ListTasksTool.NAME,
    annotations: { title: 'List the tasks', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    description: ListTasksTool.DESCRIPTION,
    inputSchema: { type: 'object', properties: {} },
  };

  // What the list starts with, which says what each of its lines holds.
  private static readonly HEADING = 'ID: name | status | priority | project';

  // What Claude is told while there's no task.
  private static readonly NONE = "There are no tasks on the user's Tasks page.";

  readonly name = ListTasksTool.NAME;
  readonly definition = ListTasksTool.DEFINITION;
  private readonly tasks: SavedTasks;

  constructor(tasks: SavedTasks) {
    this.tasks = tasks;
  }

  // The tasks as they are now, a line to each, by the names the Tasks page shows.
  call() {
    const tasks = this.tasks.all();
    if (tasks.length === 0) return { text: ListTasksTool.NONE };
    const projects = this.tasks.projects();
    const lines = tasks.map((task) =>
      [
        TaskFields.idAndName(task),
        TaskStatuses.of(task.status).label,
        TaskPriorities.of(task.priority).label,
        TaskFields.projectName(projects, task.projectId),
      ].join(' | '),
    );
    return { text: [ListTasksTool.HEADING, ...lines].join('\n') };
  }
}
