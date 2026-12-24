// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that the Claude of a session working on a task sets the task's
// status with, so the Tasks page tells you where the task stands, and whether it waits on
// you, without your opening the session.
import { SessionTask } from '../sessionTask.main.ts';
import { TaskFields } from '../taskFields.ts';
import type { AppMcpTool } from './AppMcpTool.main.ts';

export class SetTaskStatusTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'set_task_status';

  // What Claude reads of when and how to call the tool, which the Skills page shows too.
  static readonly DESCRIPTION = `Sets the status of the task this session works on, on the user's Tasks page in Floqix. The user follows their tasks there, often without opening this session, so set it whenever where the task stands changes, and before you end a turn:
- In progress: you're working on it. Floqix sets it for you when it asks you to work on the task, and each time the user sends you a message.
- User input: you need the user to answer or decide something before you can go on. Ask them in your reply too. Floqix sets it for you while you wait on a permission or on a question you ask with a tool, and when you end a turn with the task still at In progress.
- Blocked: something other than an answer from the user keeps you from going on, such as missing access, a service that's down, or other work that has to be finished first. Say what in your reply.
- Review: you've finished, and the user should look over what you did.
- Done: the task is finished, with nothing left for the user to look over, such as once they've told you they're happy with it.`;

  // The statuses that are Claude's to set, by the names the Tasks page shows. No status
  // and To do are yours: To do has Claude pick the task up.
  private static readonly STATUSES = TaskFields.STATUSES.filter(({ value }) => value !== 'none' && value !== 'todo');

  // The tool, as the server gives it to claude (see ReportArtifactTool, whose _meta says
  // why it's loaded from the start).
  private static readonly DEFINITION = {
    name: SetTaskStatusTool.NAME,
    annotations: { title: "Set the task's status", readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    description: SetTaskStatusTool.DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: SetTaskStatusTool.STATUSES.map(({ label }) => label), description: 'Where the task stands now.' },
      },
      required: ['status'],
    },
  };

  readonly name = SetTaskStatusTool.NAME;
  readonly definition = SetTaskStatusTool.DEFINITION;
  private readonly task: SessionTask;

  // The tool for a session that works on task.
  constructor(task: SessionTask) {
    this.task = task;
  }

  // Sets the task's status to the one Claude names (input), and tells Claude what it was.
  // A task at To do stays there: you've set it back since Claude last picked it up, for
  // Claude to pick it up again.
  call(input: unknown) {
    const wanted = SetTaskStatusTool.statusOf(input);
    if (!wanted) return { text: `status must be one of ${SetTaskStatusTool.STATUSES.map(({ label }) => label).join(', ')}.`, isError: true };
    const task = this.task.now();
    if (!task) return { text: `${SessionTask.GONE} There's no status to set.`, isError: true };
    const id = TaskFields.displayId(task);
    if (task.status === 'todo') {
      return { text: `${id} stays at To do, as the user has just set it back there. You'll be asked to pick it up again once you end your turn.` };
    }
    this.task.setStatus(wanted.value);
    return { text: `${id} is at ${wanted.label} now. It was at ${TaskFields.statusLabel(task.status)}.` };
  }

  // The status that input, the tool's arguments as Claude wrote them, names, or undefined
  // when it names none that's Claude's to set.
  private static statusOf(input: unknown) {
    const status = typeof input === 'object' && input !== null && 'status' in input ? input.status : undefined;
    return SetTaskStatusTool.STATUSES.find(({ label }) => label === status);
  }
}
