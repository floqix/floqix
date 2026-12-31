// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that Claude sets a task's status with. The Claude of a session
// working on a task keeps that one's true with it, so the Tasks page tells you where the
// task stands, and whether it waits on you, without your opening the session. In any
// session, Claude sets another task's with it when you ask it to, by the task's ID.
import type { Task } from '../bridge.ts';
import type { SavedTasks } from '../../services/session-store/savedTasks.main.ts';
import type { SessionTask } from './sessionTask.main.ts';
import { TaskFields } from '../task-fields/taskFields.ts';
import { TaskStatuses } from '../task-status/taskStatuses.ts';
import type { AppMcpTool } from './interfaces/AppMcpTool.main.ts';
import { TaskFinder } from './taskFinder.main.ts';

export class SetTaskStatusTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'set_task_status';

  // The statuses that are Claude's to set, by the names the Tasks page shows. No status
  // and To do are yours: To do has Claude pick the task up.
  private static readonly STATUSES = TaskStatuses.ALL.filter(({ text }) => text !== 'none' && text !== 'todo');

  // What the tool is for, as Claude reads it in a session that works on a task. When to set
  // that one's status is in the server's instructions, which come with it (see
  // TASK_INSTRUCTIONS in AppMcpServer).
  private static readonly DESCRIPTION_ON_TASK = `Sets the status of the task this session works on, on the user's Tasks page in Floqix, to where the task stands:
- In progress: you're working on it. Floqix sets it for you when it asks you to work on the task, and each time the user sends you a message.
- User input: you need the user to answer or decide something before you can go on. Ask them in your reply too. Floqix sets it for you while you wait on a permission or on a question you ask with a tool, and when you end a turn with the task still at In progress.
- Blocked: something other than an answer from the user keeps you from going on, such as missing access, a service that's down, or other work that has to be finished first. Say what in your reply.
- Review: you've finished, and the user should look over what you did.
- Done: the task is finished, with nothing left for the user to look over, such as once they've told you they're happy with it.
With id, it sets another task's. The user and the session that works on that task keep it up to date, so set it only when the user asks you to.`;

  // What it's for in a session that works on none, which has no status of its own to keep,
  // and as the Skills page shows it.
  static readonly DESCRIPTION_ON_NO_TASK =
    "Sets the status of a task on the user's Tasks page in Floqix. The user and the session that works on the task keep it up to date, so set it only when the user asks you to.";

  // The rest of the tool, as the server gives it to claude (see ReportArtifactTool, whose
  // _meta says why it's loaded from the start).
  private static readonly DEFINITION = {
    name: SetTaskStatusTool.NAME,
    annotations: { title: "Set a task's status", readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    inputSchema: {
      type: 'object',
      properties: {
        id: TaskFinder.ID_ARGUMENT,
        status: { type: 'string', enum: SetTaskStatusTool.STATUSES.map(({ label }) => label), description: 'Where the task stands now.' },
      },
      required: ['status'],
    },
  };

  readonly name = SetTaskStatusTool.NAME;
  readonly definition: typeof SetTaskStatusTool.DEFINITION & { description: string };
  private readonly tasks: SavedTasks;
  private readonly sessionTask?: SessionTask;
  private readonly finder: TaskFinder;

  // The tool for a session that may set the status of any of tasks, and works on
  // sessionTask, when it works on one.
  constructor(tasks: SavedTasks, sessionTask?: SessionTask) {
    this.tasks = tasks;
    this.sessionTask = sessionTask;
    this.finder = new TaskFinder(tasks, sessionTask);
    const description = sessionTask ? SetTaskStatusTool.DESCRIPTION_ON_TASK : SetTaskStatusTool.DESCRIPTION_ON_NO_TASK;
    this.definition = { ...SetTaskStatusTool.DEFINITION, description };
  }

  // Sets the status of the task Claude names to the one it names (input), and tells Claude
  // what it was. A task at To do stays there while a session is still to pick it up (see
  // staysAtToDo).
  call(input: unknown) {
    const wanted = SetTaskStatusTool.statusOf(input);
    if (!wanted) return { text: `status must be one of ${SetTaskStatusTool.STATUSES.map(({ label }) => label).join(', ')}.`, isError: true };
    const task = this.finder.find(input);
    if (!task) return { text: this.finder.notFound(input), isError: true };
    if (TaskFields.waitsToBePickedUp(task)) return { text: this.staysAtToDo(task) };
    this.tasks.setStatus(task, wanted.text);
    return { text: `${TaskFields.displayId(task)} is at ${wanted.label} now. It was at ${TaskStatuses.of(task.status).label}.` };
  }

  // What Claude is told of task, one at To do, which stays there: you've set it there for
  // another session to pick up, or for this one, since its Claude last picked it up.
  private staysAtToDo(task: Task) {
    const id = TaskFields.displayId(task);
    return this.sessionTask?.now()?.id === task.id
      ? `${id} stays at To do, as the user has just set it back there. You'll be asked to pick it up again once you end your turn.`
      : `${id} stays at To do, as the user has set it there for another session to pick up. They can change that on the Tasks page.`;
  }

  // The status that input, the tool's arguments as Claude wrote them, names, or undefined
  // when it names none that's Claude's to set.
  private static statusOf(input: unknown) {
    const status = typeof input === 'object' && input !== null && 'status' in input ? input.status : undefined;
    return SetTaskStatusTool.STATUSES.find(({ label }) => label === status);
  }
}
