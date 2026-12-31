// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that Claude reads a task with, as you last changed it: any task on
// the Tasks page by its ID, in any session (see ListTasksTool), or in a session working on
// a task, that one without its ID, so Claude knows where it stands, and what it asks.
import fs from 'node:fs';
import type { Task } from '../bridge.ts';
import { ImageKinds } from '../imageKinds.main.ts';
import type { SavedTasks } from '../../services/session-store/savedTasks.main.ts';
import type { SessionTask } from './sessionTask.main.ts';
import { TaskFields } from '../task-fields/taskFields.ts';
import { TaskPriorities } from '../task-priority/taskPriorities.ts';
import { TaskStatuses } from '../task-status/taskStatuses.ts';
import type { AppMcpTool } from './interfaces/AppMcpTool.main.ts';
import { SessionFields } from './sessionFields.main.ts';
import { TaskFinder } from './taskFinder.main.ts';

export class GetTaskTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'get_task';

  // What Claude reads of when to call the tool, which the Skills page shows too.
  static readonly DESCRIPTION =
    "Reads a task on the user's Tasks page in Floqix, as the page has it now: its ID, name, status, priority, project, description and images. The user can change any of them while you work, so read it again whenever you need to know where the task stands or what it asks.";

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
  // Tasks page shows, with the session whose Claude created it or changed what it says, when
  // one did, and then its description, with the images you added to it, if any.
  call(input: unknown) {
    const task = this.finder.find(input);
    if (!task) return { text: this.finder.notFound(input), isError: true };
    const claudesPart = TaskFields.claudesPart(task);
    const fields = [
      TaskFields.idAndName(task),
      `Status: ${TaskStatuses.of(task.status).label}`,
      `Priority: ${TaskPriorities.of(task.priority).label}`,
      `Project: ${TaskFields.projectName(this.tasks.projects(), task.projectId)}`,
      ...(claudesPart ? [`${claudesPart.did === 'created' ? 'Created' : 'Changed'} by: Claude in ${SessionFields.idAndTitle({ id: claudesPart.author.tabId, title: claudesPart.author.title })}`] : []),
    ];
    const text = `${fields.join('\n')}\n\n${task.description.trim() || 'It has no description.'}`;
    const images = GetTaskTool.imagesOf(task);
    return images.length > 0 ? { text, images } : { text };
  }

  // The images you added to task, as an MCP tool gives Claude images: each one's bytes in
  // base64, and its type. One that has gone from the app's data folder is left out.
  private static imagesOf(task: Task) {
    return (task.images ?? []).flatMap(({ path }) => {
      try {
        const bytes = fs.readFileSync(path);
        const kind = ImageKinds.ofBytes(bytes);
        return kind ? [{ data: bytes.toString('base64'), mimeType: kind.type }] : [];
      } catch {
        return [];
      }
    });
  }
}
