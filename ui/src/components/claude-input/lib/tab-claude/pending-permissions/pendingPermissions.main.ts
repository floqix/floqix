// Runs in the main process (see the top of main.ts): what the claude a chat works with (see
// TabClaude in tabClaude.main.ts) waits on you to allow or deny, until it has your answer
// or no longer needs it.
import type { PermissionDecision, PermissionRequest } from '../../../../../lib/bridge.ts';
import type { ClaudeCli } from '../../../../../lib/claude-cli/claudeCli.main.ts';
import type { QuestionsReply } from '../../askedQuestions.main.ts';
import type { ToolPermissionAsk } from '../../interfaces/ToolPermissionAsk.main.ts';
import { PermissionAnswers } from '../../permissionAnswers.main.ts';
import type { SessionGrants } from '../../sessionGrants.main.ts';
import { PermissionRequests } from './permissionRequests.main.ts';

export class PendingPermissions {
  private readonly cli: ClaudeCli;
  // What you've allowed for the tab's session (see SessionGrants).
  private readonly grants: SessionGrants;
  // Each request that waits on you, by its ID, the oldest first: as claude made it (ask),
  // which the answer goes by, and as the chat shows it (request; see PermissionRequests).
  private readonly asked = new Map<string, { ask: ToolPermissionAsk; request: PermissionRequest }>();

  constructor(cli: ClaudeCli, grants: SessionGrants) {
    this.cli = cli;
    this.grants = grants;
  }

  // Takes in claude's request to use a tool (ask), with the ID id, and says whether it waits
  // on you: a call you've allowed for the session is answered at once instead.
  add(id: string, ask: ToolPermissionAsk) {
    const granted = this.grants.grantedAnswer(id, ask);
    if (granted) {
      this.cli.write(granted);
      return false;
    }
    this.asked.set(id, { ask, request: PermissionRequests.of(id, ask) });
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
  // session is kept for the tab (see SessionGrants.grant), and any other request waiting that
  // it covers goes ahead with it.
  answer(id: string, decision: PermissionDecision) {
    const waitingOn = this.asked.get(id);
    if (!waitingOn) return;
    this.asked.delete(id);
    this.grants.grant(waitingOn.ask, decision);
    this.cli.write(PermissionAnswers.answer(id, waitingOn.ask, decision));
    this.answerGranted();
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

  // Lets each request still waiting on you that what you've allowed for the session now
  // covers go ahead (see SessionGrants.grantedAnswer).
  private answerGranted() {
    for (const [id, waiting] of this.asked) {
      const granted = this.grants.grantedAnswer(id, waiting.ask);
      if (!granted) continue;
      this.asked.delete(id);
      this.cli.write(granted);
    }
  }
}
