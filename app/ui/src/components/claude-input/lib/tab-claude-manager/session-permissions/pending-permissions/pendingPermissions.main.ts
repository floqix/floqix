// Runs in the main process (see the top of main.ts): what the claude that a tab's chat works with
// (see TabClaude in tabClaude.main.ts) waits on you to allow or deny, each request until claude has
// your answer to it or no longer needs it. What you allow for the rest of the session holds for the
// claudes that the chat starts later too, so that's kept with the tab (see SessionPermissions).
import type { AppMcpServer } from '../../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import type { ToolPermission } from '../../../../../../lib/app-mcp-server/interfaces/ToolPermission.main.ts';
import type { PermissionRequest, QuestionsReply } from '../../../../../../lib/bridge.ts';
import type { ToolPermissionAsk } from '../../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import type { ClaudeWorkplace } from '../../interfaces/ClaudeWorkplace.main.ts';
import { ToolKinds } from '../../toolKinds.main.ts';
import { AskText } from '../askText.main.ts';
import type { PermissionAnsweringClaude } from '../PermissionAnsweringClaude.main.ts';
import type { SessionGrants } from '../sessionGrants.main.ts';
import { PermissionAnswers } from './permissionAnswers.main.ts';
import { PermissionRequests } from './permissionRequests.main.ts';
import { ProposedChanges } from './proposed-changes/proposedChanges.main.ts';

// A request that waits on you: as claude made it (ask), which the answer goes by; for one of the
// app's own tools, what it asks (permission), whose work your Allow does; and as the chat shows it
// (request; see PermissionRequests), which one to write a file has only once the app has compared
// the change with the file.
type PendingPermission = { ask: ToolPermissionAsk; permission?: ToolPermission; request?: PermissionRequest };

export class PendingPermissions {
  private readonly claude: PermissionAnsweringClaude;
  // The app's own MCP server, whose tools that need your permission each time say what the
  // chat asks you (see toolThatAsks in AppMcpServer).
  private readonly appServer: AppMcpServer;
  // What you've allowed for the rest of the session, which your answers add to.
  private readonly grants: SessionGrants;
  // What Claude's writes would change in the session's files.
  private readonly changes: ProposedChanges;
  private readonly onAsk: () => void;
  // Each request that waits on you, by its ID, the oldest first.
  private readonly asked = new Map<string, PendingPermission>();

  // For claude, which was started with the app's own MCP server (appServer) and works at
  // workplace, in a session for which you've allowed what grants has. onAsk is called each time
  // the chat has another request to show you.
  constructor(claude: PermissionAnsweringClaude, appServer: AppMcpServer, grants: SessionGrants, { cwd, host }: ClaudeWorkplace, onAsk: () => void) {
    this.claude = claude;
    this.appServer = appServer;
    this.grants = grants;
    this.changes = new ProposedChanges(cwd ?? process.cwd(), host);
    this.onAsk = onAsk;
  }

  // Takes in claude's request to use a tool (ask), with the ID id, which waits on you, unless
  // it needs no answer of yours, and is allowed at once instead (see needsYou).
  add(id: string, ask: ToolPermissionAsk) {
    if (!this.needsYou(ask)) {
      this.claude.answerPermission(id, PermissionAnswers.allow(ask));
      return;
    }
    const permission = this.appServer.toolThatAsks(ask.tool_name)?.asks?.(ask.input).permission;
    const pending: PendingPermission = { ask, permission };
    this.asked.set(id, pending);
    if (!permission && ToolKinds.of(AskText.toolOf(ask)) === 'write') {
      void this.compare(id, pending);
      return;
    }
    pending.request = permission ? PermissionRequests.ofAppTool(id, ask, permission) : PermissionRequests.of(id, ask);
    this.onAsk();
  }

  // Whether the request with the ID id waits on you.
  has(id: string) {
    return this.asked.has(id);
  }

  // The requests that wait on you, as the chat shows them, the oldest first. One whose change is
  // still being compared holds back those after it, as the chat asks you about the first: were it
  // to come in front of another later, your click could answer the wrong one.
  requests() {
    const requests: PermissionRequest[] = [];
    for (const { request } of this.asked.values()) {
      if (!request) break;
      requests.push(request);
    }
    return requests;
  }

  // The IDs of the requests that wait on you, the oldest first.
  ids() {
    return [...this.asked.keys()];
  }

  // Gives claude your answer (decision) to its request with the ID id. What you allow for the
  // session is kept with the tab (see SessionGrants.grant), what you allow one of the app's own
  // tools is done before claude calls it (see ToolPermission), and any other request waiting
  // that either covers goes ahead with it.
  answer(id: string, decision: string) {
    const waitingOn = this.asked.get(id);
    if (!waitingOn) return;
    this.asked.delete(id);
    if (decision !== 'deny') waitingOn.permission?.allowed();
    this.grants.grant(waitingOn.ask, decision);
    this.claude.answerPermission(id, PermissionAnswers.answer(waitingOn.ask, decision));
    this.answerCovered();
  }

  // Gives claude your answer (reply) to the questions it asks in its request with the ID id:
  // what you picked or typed for each, or a reply of your own in place of them (see
  // AskedQuestions).
  answerQuestions(id: string, reply: QuestionsReply) {
    const waitingOn = this.asked.get(id);
    if (!waitingOn) return;
    this.asked.delete(id);
    this.claude.answerPermission(id, PermissionAnswers.answerQuestions(waitingOn.ask, reply));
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

  // Compares the change that a request with the ID id (pending) asks for with its file, for the
  // chat to show, unless claude no longer waits for it by then.
  private async compare(id: string, pending: PendingPermission) {
    const change = await this.changes.of(pending.ask);
    if (this.asked.get(id) !== pending) return;
    pending.request = PermissionRequests.of(id, pending.ask, change);
    this.onAsk();
  }

  // Lets each request still waiting on you that what you've allowed now covers go ahead (see
  // needsYou).
  private answerCovered() {
    for (const [id, waiting] of this.asked) {
      if (this.needsYou(waiting.ask)) continue;
      this.asked.delete(id);
      this.claude.answerPermission(id, PermissionAnswers.allow(waiting.ask));
    }
  }

  // Whether only you can answer claude's request (ask): not when you've allowed the same call
  // for the session (see SessionGrants.allows), nor when it's for one of the app's own tools
  // that has nothing to ask you, as when you've allowed it already, and which tells Claude so
  // once it's called.
  private needsYou(ask: ToolPermissionAsk) {
    const tool = this.appServer.toolThatAsks(ask.tool_name);
    return tool ? Boolean(tool.asks?.(ask.input).permission) : !this.grants.allows(ask);
  }
}
