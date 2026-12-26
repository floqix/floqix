// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that the Claude of any session creates a task on the Tasks page with,
// for a session of its own to pick up, wherever its project is. So it's how one session hands
// work to another. Claude doesn't ask you before it creates one, as nothing works on a task
// until you've set it to To do, which Claude can't, and the task says which session it's from
// (see createdBy in Task).
import type { AllSessions } from '../allSessions.main.ts';
import type { SavedTasks } from '../savedTasks.main.ts';
import { TaskFields } from '../taskFields.ts';
import type { AppMcpTool } from './interfaces/AppMcpTool.main.ts';
import { ProjectFinder } from './projectFinder.main.ts';
import { ProjectSessions } from './projectSessions.main.ts';
import { ToolInput } from './toolInput.main.ts';

export class CreateTaskTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'create_task';

  // What Claude reads of when to call the tool, which the Skills page shows too. Like
  // ListTasksTool's, it says that these aren't Claude's own todos.
  static readonly DESCRIPTION =
    "Creates a task on the user's Tasks page in Floqix, for Claude to pick up in a session of its own, not one of your own todos. Create one when the user asks you to, or has agreed to it, such as for work you came across outside what they asked for. Nothing starts on it until the user starts it there. The session that picks it up knows only what the task says, not this conversation.";

  // The tool, as the server gives it to claude (see ReportArtifactTool, whose _meta says
  // why it's loaded from the start). The same call again creates nothing (see call).
  private static readonly DEFINITION = {
    name: CreateTaskTool.NAME,
    annotations: { title: 'Create a task', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    description: CreateTaskTool.DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: `What there is to do, on one line of at most ${TaskFields.MAX_NAME} characters.` },
        description: {
          type: 'string',
          description: 'What Claude is to do, with all it needs to know for it, such as the files, commands and decisions it comes down to. Leave it out when the name says it all.',
        },
        project: {
          type: 'string',
          description: `The project it's for, by its name, or ${ProjectSessions.NO_PROJECT}. Leave it out for this session's own.`,
        },
      },
      required: ['name'],
    },
  };

  readonly name = CreateTaskTool.NAME;
  readonly definition = CreateTaskTool.DEFINITION;
  private readonly tasks: SavedTasks;
  private readonly sessions: AllSessions;
  private readonly tabId: number;

  // The tool for the session whose ID is tabId, which adds to tasks, each for a project among
  // those of sessions.
  constructor(tasks: SavedTasks, sessions: AllSessions, tabId: number) {
    this.tasks = tasks;
    this.sessions = sessions;
    this.tabId = tabId;
  }

  // Creates the task Claude has written (input), and tells Claude its ID. One that the session
  // has created already isn't created again: when a call times out, as while the app is closed,
  // Claude may call again, and both calls come once the app is back.
  call(input: unknown) {
    const given = new ToolInput(input);
    const name = given.text('name')?.replace(/\s+/g, ' ');
    if (name === undefined) return { text: 'name must say what there is to do.', isError: true };
    if (name.length > TaskFields.MAX_NAME) {
      return { text: `name must be at most ${TaskFields.MAX_NAME} characters, and it's ${name.length}. The rest can go in description.`, isError: true };
    }
    const projects = ProjectSessions.of(this.sessions);
    const finder = new ProjectFinder(projects);
    const wanted = given.text('project');
    const project = wanted === undefined ? ProjectSessions.withSession(projects, this.tabId) : finder.find(wanted);
    if (wanted !== undefined && !project) return { text: finder.notFound(wanted), isError: true };

    const draft = { name, description: given.text('description') ?? '', projectId: project?.id ?? null };
    const already = this.tasks.createdAs(draft, this.tabId);
    if (already) {
      return { text: `This session has created that task already, so nothing changed: it's ${TaskFields.idAndName(already)}, at ${TaskFields.statusLabel(already.status)}.` };
    }
    const task = this.tasks.create(draft, this.tabId);
    const where = project && project.id !== null ? `in the project ${project.name}` : 'in no project';
    return { text: `Created ${TaskFields.idAndName(task)}, ${where}. Claude picks it up once the user starts it on the Tasks page.` };
  }
}
