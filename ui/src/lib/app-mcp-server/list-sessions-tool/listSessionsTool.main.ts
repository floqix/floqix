// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that the Claude of any session lists your sessions with, wherever
// they run. Claude Code has a tool of its own that lists sessions, ListAgents, but only those
// on the machine it runs on, so a session in a container sees none of the others with it.
import type { AllSessions } from '../../allSessions.main.ts';
import type { AppMcpTool } from '../interfaces/AppMcpTool.main.ts';
import { ProjectFinder } from '../projectFinder.main.ts';
import { ProjectSessions } from '../projectSessions.main.ts';
import { SessionFields } from '../sessionFields.main.ts';
import { ToolInput } from '../toolInput.main.ts';
import { SessionList } from './sessionList.main.ts';

export class ListSessionsTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'list_sessions';

  // How many sessions it lists unless Claude asks for all of them, as Claude's desktop app
  // does.
  private static readonly MOST = 20;

  // What Claude reads of what the tool lists, which the Skills page shows too.
  static readonly DESCRIPTION = `Lists the user's sessions in Floqix, the app you run in, in all their projects and wherever they run: on their local machine, in containers and on SSH hosts. Each has its ID, its title, what Claude is doing in it, when its last message or answer came, and the ID of the task it works on, if it does. It lists the ${ListSessionsTool.MOST} most recently active, or every one with all. The app shows the user no session's ID, so name a session to them by its title.`;

  // The tool, as the server gives it to claude (see ReportArtifactTool). It isn't loaded from
  // the start, as its text would then be in every session, whether Claude needs it or not:
  // Claude has its name, which the server's instructions tell it of (see AppMcpServer), and
  // loads it when it needs it.
  private static readonly DEFINITION = {
    name: ListSessionsTool.NAME,
    annotations: { title: 'List the sessions', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    description: ListSessionsTool.DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        project: {
          type: 'string',
          description: `Lists only the sessions in this project, by its name, or those in none with ${ProjectSessions.NO_PROJECT}.`,
        },
        state: { type: 'string', enum: SessionFields.states(), description: 'Lists only the sessions in this state.' },
        all: { type: 'boolean', description: `Lists every session, not only the ${ListSessionsTool.MOST} most recently active.` },
      },
    },
  };

  readonly name = ListSessionsTool.NAME;
  readonly definition = ListSessionsTool.DEFINITION;
  private readonly sessions: AllSessions;
  private readonly tabId: number;

  // The tool for the session whose ID is tabId, which lists it with all the others.
  constructor(sessions: AllSessions, tabId: number) {
    this.sessions = sessions;
    this.tabId = tabId;
  }

  // The sessions Claude asks for (input), as they are now, under their projects, with every
  // project and machine that has none, unless it asks for a part of them.
  call(input: unknown) {
    const given = new ToolInput(input);
    const every = ProjectSessions.of(this.sessions);
    const finder = new ProjectFinder(every);
    const name = given.text('project');
    const project = name === undefined ? undefined : finder.find(name);
    if (name !== undefined && !project) return { text: finder.notFound(name), isError: true };
    const state = given.text('state');
    if (state !== undefined && !SessionFields.states().includes(state)) return { text: `state must be one of ${SessionFields.states().join(', ')}.`, isError: true };

    const inState = (project ? [project] : every).map((each) => each.inState(state));
    const matching = inState.flatMap((each) => each.sessions);
    const listed = given.flag('all') ? matching : SessionFields.byActivity(matching).slice(0, ListSessionsTool.MOST);
    const list = new SessionList(this.sessions, listed);
    const narrowed = project !== undefined || state !== undefined;
    const parts = [
      `This session is ${SessionFields.displayId({ id: this.tabId })}. ${list.count(matching.length, narrowed)}`,
      list.of(narrowed ? inState.filter((each) => each.sessions.length > 0) : inState),
      narrowed ? undefined : list.hostsWithout(every),
      listed.length < matching.length ? `Pass all to list the ${matching.length - listed.length} left out too, or narrow the list with project or state.` : undefined,
    ];
    return { text: parts.filter((part) => part !== undefined).join('\n\n') };
  }
}
