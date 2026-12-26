// Runs in the main process (see the top of main.ts): what the claude a chat works with (see
// TabClaude in tabClaude.main.ts) waits on you to allow or deny, until it has your answer
// or no longer needs it.
import type { AppMcpServer } from '../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import type { ToolPermission } from '../../../../../lib/app-mcp-server/interfaces/ToolPermission.main.ts';
import type { PermissionDecision, PermissionRequest } from '../../../../../lib/bridge.ts';
import type { ClaudeCli } from '../../../../../lib/claude-cli/claudeCli.main.ts';
import type { QuestionsReply } from '../../askedQuestions.main.ts';
import type { ToolPermissionAsk } from '../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { PermissionAnswers } from '../../permissionAnswers.main.ts';
import type { SessionGrants } from '../../sessionGrants.main.ts';
import { PermissionRequests } from './permissionRequests.main.ts';

export class PendingPermissions {
  private readonly cli: ClaudeCli;
  // What you've allowed for the tab's session (see SessionGrants).
  private readonly grants: SessionGrants;
  // The app's own MCP server, whose tools that need your permission each time say what the
  // chat asks you (see toolThatAsks in AppMcpServer).
  private readonly appServer: AppMcpServer;
  // Each request that waits on you, by its ID, the oldest first: as claude made it (ask),
  // which the answer goes by; as the chat shows it (request; see PermissionRequests); and for
  // one of those tools, what it asks (permission), whose work your Allow does.
  private readonly asked = new Map<string, { ask: ToolPermissionAsk; request: PermissionRequest; permission?: ToolPermission }>();

  constructor(cli: ClaudeCli, grants: SessionGrants, appServer: AppMcpServer) {
    this.cli = cli;
    this.grants = grants;
    this.appServer = appServer;
  }

  // Takes in claude's request to use a tool (ask), with the ID id, and says whether it waits
  // on you: one that needs no answer of yours is answered at once instead (see allowUnasked).
  add(id: string, ask: ToolPermissionAsk) {
    const allowed = this.allowUnasked(id, ask);
    if (allowed) {
      this.cli.write(allowed);
      return false;
    }
    const permission = this.appServer.toolThatAsks(ask.tool_name)?.asks?.(ask.input);
    const request = permission ? PermissionRequests.ofAppTool(id, ask, permission) : PermissionRequests.of(id, ask);
    this.asked.set(id, { ask, request, permission });
    return true;
  }

  // Whether the request with the ID id waits on you.
  has(id: string) {
    return this.asked.has(id);
  }

  // The requests that wait on you, as the chat shows them, the oldest first.
  requests() {
    return [...this.asked.values()].map((waiting) => waiting.request);
  }

  // The IDs of the requests that wait on you, the oldest first.
  ids() {
    return [...this.asked.keys()];
  }

  // Gives claude your answer (decision) to its request with the ID id. What you allow for the
  // session is kept for the tab (see SessionGrants.grant), what you allow one of the app's own
  // tools is done before claude calls it (see ToolPermission), and any other request waiting
  // that either covers goes ahead with it.
  answer(id: string, decision: PermissionDecision) {
    const waitingOn = this.asked.get(id);
    if (!waitingOn) return;
    this.asked.delete(id);
    if (decision !== 'deny') waitingOn.permission?.allowed();
    this.grants.grant(waitingOn.ask, decision);
    this.cli.write(PermissionAnswers.answer(id, waitingOn.ask, decision));
    this.answerCovered();
  }

  // Gives claude your answer (reply) to the questions it asks in its request with the ID id:
  // what you picked or typed for each, or a reply of your own in place of them (see
  // AskedQuestions).
  answerQuestions(id: string, reply: QuestionsReply) {
    const waitingOn = this.asked.get(id);
    if (!waitingOn) return;
    this.asked.delete(id);
    this.cli.write(PermissionAnswers.answerQuestions(id, waitingOn.ask, reply));
  }

  // claude no longer needs the answer to its request with the ID id. Says whether it waited
  // on you.
  cancel(id: string) {
    return this.asked.delete(id);
  }

  // None waits on you any more, as claude's turn has ended.
  clear() {
    this.asked.clear();
  }

  // Lets each request still waiting on you that what you've allowed now covers go ahead (see
  // allowUnasked).
  private answerCovered() {
    for (const [id, waiting] of this.asked) {
      const allowed = this.allowUnasked(id, waiting.ask);
      if (!allowed) continue;
      this.asked.delete(id);
      this.cli.write(allowed);
    }
  }

  // claude's line allowing its request with the ID id (ask) without asking you, or undefined
  // when only you can answer it: you've allowed the same call for the session (see
  // SessionGrants.grantedAnswer), or it's for one of the app's own tools that has nothing to
  // ask you, as when you've allowed it already, and which tells Claude so once it's called.
  private allowUnasked(id: string, ask: ToolPermissionAsk) {
    const tool = this.appServer.toolThatAsks(ask.tool_name);
    if (tool) return tool.asks?.(ask.input) ? undefined : PermissionAnswers.allow(id, ask);
    return this.grants.grantedAnswer(id, ask);
  }
}
