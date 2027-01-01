// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that Claude changes a task with: any task on the Tasks page by its
// ID, in any session, or in a session working on a task, that one without its ID. Claude
// doesn't ask you before it changes one, as a task that waits for a session to pick it up
// isn't changed, so what you have Claude start on is always there for you to read first, and
// one that Claude rewords says in which session (see changedBy in Task). Its status is for
// SetTaskStatusTool.
import type { AllSessions } from '../../allSessions.main.ts';
import type { Task } from '../../bridge.ts';
import type { ClaudeTaskChanges, SavedTasks } from '../../../services/session-store/savedTasks.main.ts';
import type { SessionTask } from '../sessionTask.main.ts';
import { TaskFields } from '../../task-fields/taskFields.ts';
import { TaskPriorities } from '../../task-priority/taskPriorities.ts';
import { DeleteTasksTool } from '../delete-tasks-tool/deleteTasksTool.main.ts';
import { GetTaskTool } from '../getTaskTool.main.ts';
import type { AppMcpTool } from '../interfaces/AppMcpTool.main.ts';
import { ProjectFinder } from '../projectFinder.main.ts';
import { ProjectSessions } from '../projectSessions.main.ts';
import { SetTaskStatusTool } from '../setTaskStatusTool.main.ts';
import { TaskFinder } from '../taskFinder.main.ts';
import { TaskName } from '../taskName.main.ts';
import { UpdateTaskInput } from './updateTaskInput.main.ts';

export class UpdateTaskTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'update_task';

  // What Claude reads of when to call the tool, which the Skills page shows too. Like
  // ListTasksTool's, it says that these aren't Claude's own todos.
  static readonly DESCRIPTION = `Changes a task on the user's Tasks page in Floqix, not one of your own todos: its name, description, priority or project. What you leave out stays as it is. Change one when the user asks you to, or has agreed to it. A session that already works on the task isn't told of the change. ${SetTaskStatusTool.NAME} sets a task's status, and ${DeleteTasksTool.NAME} deletes tasks.`;

  // The tool, as the server gives it to claude (see ReportArtifactTool, whose _meta says
  // why it's loaded from the start). The same call again changes nothing (see call).
  private static readonly DEFINITION = {
    name: UpdateTaskTool.NAME,
    annotations: { title: 'Change a task', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    description: UpdateTaskTool.DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        id: TaskFinder.ID_ARGUMENT,
        name: TaskName.ARGUMENT,
        description: {
          type: 'string',
          description: `What Claude is to do, in full, as it replaces the whole description the task has now, which ${GetTaskTool.NAME} reads. An empty string leaves the task with none.`,
        },
        priority: { type: 'string', enum: UpdateTaskInput.PRIORITIES, description: 'How much it matters.' },
        project: { type: 'string', description: `The project it's for, by its name, or ${ProjectSessions.NO_PROJECT}.` },
      },
    },
  };

  readonly name = UpdateTaskTool.NAME;
  readonly definition = UpdateTaskTool.DEFINITION;
  private readonly tasks: SavedTasks;
  private readonly sessions: AllSessions;
  private readonly tabId: number;
  private readonly finder: TaskFinder;

  // The tool for the session whose ID is tabId, which changes any of tasks, each for a
  // project among those of sessions, and works on sessionTask, when it works on one.
  constructor(tasks: SavedTasks, sessions: AllSessions, tabId: number, sessionTask?: SessionTask) {
    this.tasks = tasks;
    this.sessions = sessions;
    this.tabId = tabId;
    this.finder = new TaskFinder(tasks, sessionTask);
  }

  // Changes the task Claude names as it asks (input), and tells Claude what it was before, so
  // it can put that back if you ask it to, as the app keeps no copy. A task that waits for a
  // session to pick it up stays as you set it to To do with.
  call(input: unknown) {
    const asked = new UpdateTaskInput(input, new ProjectFinder(ProjectSessions.of(this.sessions)));
    const problem = asked.problem();
    if (problem !== undefined) return { text: problem, isError: true };
    const task = this.finder.find(input);
    if (!task) return { text: this.finder.notFound(input), isError: true };
    const id = TaskFields.displayId(task);
    if (TaskFields.waitsToBePickedUp(task)) {
      return { text: `${id} stays as it is, as the user has set it to To do, for a session to pick it up as it's written. They can change it on the Tasks page.` };
    }
    const changes = asked.changesTo(task);
    if (Object.keys(changes).length === 0) return { text: `${id} is like that already, so nothing changed.` };
    this.tasks.change(task, changes, this.tabId);
    return { text: `Changed ${TaskFields.idAndName({ ...task, ...changes })}. Before the change:\n${this.before(task, changes)}` };
  }

  // What each field of task that changes was until now, a field to a line, by the names the
  // Tasks page shows, with the description last, as it may take many.
  private before(task: Task, changes: ClaudeTaskChanges) {
    const description = task.description.trim();
    return [
      ...(changes.name === undefined ? [] : [`Name: ${task.name.trim() || 'none'}`]),
      ...(changes.priority === undefined ? [] : [`Priority: ${TaskPriorities.of(task.priority).label}`]),
      ...('projectId' in changes ? [`Project: ${TaskFields.projectName(this.tasks.projects(), task.projectId)}`] : []),
      ...(changes.description === undefined ? [] : [description ? `Description:\n${description}` : 'Description: none']),
    ].join('\n');
  }
}
