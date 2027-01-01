// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that the Claude of any session asks you with to let its project's
// sessions read what was said in those of another project (see ReadSessionTool). You're asked
// each time (see asks in AppMcpTool), and what you allow holds until you revoke it in Settings
// (see SavedProjectAccess).
import type { AllSessions } from '../../allSessions.main.ts';
import { ProjectAccessWords } from '../../projectAccessWords.ts';
import type { SavedProjectAccess } from '../../../services/session-store/savedProjectAccess.main.ts';
import type { AppMcpTool } from '../interfaces/AppMcpTool.main.ts';
import type { AskedPermission } from '../interfaces/AskedPermission.main.ts';
import { ListSessionsTool } from '../list-sessions-tool/listSessionsTool.main.ts';
import { ProjectFinder } from '../projectFinder.main.ts';
import { ProjectSessions } from '../projectSessions.main.ts';
import { ToolInput } from '../toolInput.main.ts';
import { UnaskedCall } from '../unaskedCall.main.ts';
import { AccessRequest } from './accessRequest.main.ts';
import type { AccessAsked } from './interfaces/AccessAsked.main.ts';

export class RequestAccessTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'request_access';

  // The tool that reads a session, by its name rather than as ReadSessionTool.NAME, as that
  // class takes this one's name, and neither has loaded before the other.
  private static readonly READ_SESSION = 'read_session';

  // What Claude reads of when to call the tool, which the Skills page shows too.
  static readonly DESCRIPTION = `Asks the user to let the sessions in this session's project read what was said in those of another project, with ${RequestAccessTool.READ_SESSION}. The user sees your reason and decides. What they allow holds for every session in this project until they revoke it, so ask only when what you're doing needs it.`;

  // The tool, as the server gives it to claude. It isn't loaded from the start (see
  // ListSessionsTool). Claude Code asks you before each call of it, whatever you've allowed
  // (requiresUserInteraction).
  private static readonly DEFINITION = {
    name: RequestAccessTool.NAME,
    annotations: { title: 'Request access to a project', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    description: RequestAccessTool.DESCRIPTION,
    inputSchema: {
      type: 'object',
      properties: {
        project: {
          type: 'string',
          description: `The project whose sessions to read, by its name, as ${ListSessionsTool.NAME} gives it, or ${ProjectSessions.NO_PROJECT} for those in none.`,
        },
        reason: { type: 'string', description: 'Why you need to read them, in a sentence, for the user to decide by.' },
      },
      required: ['project', 'reason'],
    },
    _meta: { 'anthropic/requiresUserInteraction': true },
  };

  readonly name = RequestAccessTool.NAME;
  readonly definition = RequestAccessTool.DEFINITION;
  private readonly sessions: AllSessions;
  private readonly access: SavedProjectAccess;
  private readonly tabId: number;

  // The tool for the session whose ID is tabId, among all of sessions, which adds what you
  // allow to access.
  constructor(sessions: AllSessions, access: SavedProjectAccess, tabId: number) {
    this.sessions = sessions;
    this.access = access;
    this.tabId = tabId;
  }

  // What the chat asks you, unless Claude asked wrongly, or its project's sessions may read
  // those in the other already.
  asks(input: unknown): AskedPermission {
    const { wanted } = this.askedFor(input);
    if (!wanted || this.access.allows(wanted.own.id, wanted.project.id)) return {};
    const projectAccess = { readerId: wanted.own.id, projectId: wanted.project.id };
    const words = new ProjectAccessWords(projectAccess, this.sessions.projects(), this.sessions.hosts());
    return { permission: new AccessRequest(projectAccess, words, wanted.reason, this.access) };
  }

  // Tells Claude whether its project's sessions may read those in the other now. It never lets
  // them itself: your Allow does (see AccessRequest), so a call you weren't asked about changes
  // nothing.
  call(input: unknown): { text: string; isError?: boolean } {
    const { wanted, problem } = this.askedFor(input);
    if (problem !== undefined) return { text: problem, isError: true };
    if (wanted && this.access.allows(wanted.own.id, wanted.project.id)) {
      return { text: `This session can read those in ${wanted.project.heading()}. ${RequestAccessTool.READ_SESSION} reads one by its ID.` };
    }
    return UnaskedCall.ANSWER;
  }

  // What Claude asks for with input.
  private askedFor(input: unknown): AccessAsked {
    const given = new ToolInput(input);
    const name = given.text('project');
    const reason = given.text('reason');
    if (name === undefined) return { problem: `Give the project whose sessions to read, by its name. ${ListSessionsTool.NAME} lists them all.` };
    if (reason === undefined) return { problem: 'Give the reason you need to read them, for the user to decide by.' };
    const projects = ProjectSessions.of(this.sessions);
    const finder = new ProjectFinder(projects);
    const project = finder.find(name);
    if (!project) return { problem: finder.notFound(name) };
    const own = ProjectSessions.withSession(projects, this.tabId);
    return own ? { wanted: { own, project, reason } } : { problem: "The user has deleted this session, so it can't ask for access." };
  }
}
