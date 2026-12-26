// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that the Claude of any session deletes tasks from the Tasks page with.
// You're asked each time (see asks in AppMcpTool), once for all the tasks of a call, as the
// Tasks page asks you once for all the rows you've selected.
import type { Task } from '../../bridge.ts';
import type { SavedTasks } from '../../savedTasks.main.ts';
import { TaskFields } from '../../taskFields.ts';
import type { AppMcpTool } from '../interfaces/AppMcpTool.main.ts';
import type { ToolPermission } from '../interfaces/ToolPermission.main.ts';
import { ListTasksTool } from '../listTasksTool.main.ts';
import { ToolInput } from '../toolInput.main.ts';
import { UnaskedCall } from '../unaskedCall.main.ts';
import { TaskDeletion } from './taskDeletion.main.ts';

// What Claude asks to have deleted (tasks), or what's wrong with how it asked (problem).
type Asked = { tasks: Task[] } | { problem: string };

export class DeleteTasksTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'delete_tasks';

  // The most tasks a call takes: what the chat asks you is cut off at a length (see
  // StepPayloads.MAX_PAYLOAD) that this many always fit in, so you're shown each one that goes.
  private static readonly MOST = 50;

  // What Claude reads of when to call the tool, which the Skills page shows too. Like
  // ListTasksTool's, it says that these aren't Claude's own todos.
  static readonly DESCRIPTION =
    "Deletes tasks from the user's Tasks page in Floqix, not your own todos, which can't be undone. Floqix shows the user which ones and asks them first, each time, so there's no need to ask them yourself. Call it only when they want the tasks gone: one that's finished can stay there, at Done.";

  // The tool, as the server gives it to claude. It isn't loaded from the start: UpdateTaskTool,
  // which is, names it. Claude Code asks you before each call of it, whatever you've allowed
  // (requiresUserInteraction).
  private static readonly DEFINITION = {
    name: DeleteTasksTool.NAME,
    annotations: { title: 'Delete tasks', readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    description: DeleteTasksTool.DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        ids: {
          type: 'array',
          items: { type: 'string' },
          description: `The IDs of the tasks to delete, such as T-12, at most ${DeleteTasksTool.MOST}. The user is asked once for all of them.`,
        },
      },
      required: ['ids'],
    },
    _meta: { 'anthropic/requiresUserInteraction': true },
  };

  readonly name = DeleteTasksTool.NAME;
  readonly definition = DeleteTasksTool.DEFINITION;
  private readonly tasks: SavedTasks;

  // The tasks you've let this session's Claude delete, as they were. Its call comes once
  // you've allowed it, when they're gone already (see call).
  private readonly deleted: Task[] = [];

  // The tool for a session, which deletes any of tasks.
  constructor(tasks: SavedTasks) {
    this.tasks = tasks;
  }

  // What the chat asks you, unless Claude asked wrongly, or what it asks for is gone already.
  asks(input: unknown): ToolPermission | undefined {
    const asked = this.askedFor(input);
    const left = 'problem' in asked ? [] : asked.tasks.filter(this.isThere);
    return left.length > 0 ? new TaskDeletion(left, this.delete) : undefined;
  }

  // Tells Claude which tasks are gone, now that you've allowed it (see TaskDeletion), and the
  // same when it's called again. It never deletes them itself, so a call you weren't asked
  // about deletes nothing.
  call(input: unknown): { text: string; isError?: boolean } {
    const asked = this.askedFor(input);
    if ('problem' in asked) return { text: asked.problem, isError: true };
    if (asked.tasks.some(this.isThere)) return UnaskedCall.ANSWER;
    const names = asked.tasks.map(TaskFields.idAndName);
    return { text: names.length === 1 ? `Deleted ${names[0]}.` : `Deleted ${names.length} tasks:\n${names.join('\n')}` };
  }

  // The tasks Claude names with input, each once, those it has had deleted already too. An ID
  // that no task has is a mistake for Claude to fix first, so that you're asked once, about
  // the tasks it means.
  private askedFor(input: unknown): Asked {
    const ids = [...new Set(new ToolInput(input).texts('ids').map((id) => id.toUpperCase()))];
    if (ids.length === 0) return { problem: `Give the IDs of the tasks to delete, such as T-12. ${ListTasksTool.NAME} lists them all.` };
    if (ids.length > DeleteTasksTool.MOST) return { problem: `Give at most ${DeleteTasksTool.MOST} tasks at a time, so that the user can look them over.` };
    const found = ids.map((id) => ({ id, task: this.tasks.withDisplayId(id) ?? this.deleted.find((task) => TaskFields.displayId(task) === id) }));
    const unknown = found.filter(({ task }) => !task).map(({ id }) => id);
    if (unknown.length > 0) return { problem: `No task has the ID ${unknown.join(' or ')}, so nothing was deleted. ${ListTasksTool.NAME} lists them all.` };
    return { tasks: found.flatMap(({ task }) => task ?? []) };
  }

  // Whether task is one that this session's Claude hasn't had deleted.
  private readonly isThere = (task: Task) => !this.deleted.some(({ id }) => id === task.id);

  // Deletes tasks, as you've allowed.
  private readonly delete = (tasks: Task[]) => {
    this.tasks.delete(tasks);
    this.deleted.push(...tasks);
  };
}
