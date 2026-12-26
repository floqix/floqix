import type { Step, PermissionRequest, Answer, PermissionDecision } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { AnswerNumbering } from '../answerNumbering.main.ts';
import type { QuestionsReply } from '../askedQuestions.main.ts';

// A claude run whose answers the page hasn't all saved yet (see ChatRuns). tabId is the
// ID of the tab whose chat it's for; turnStartedAt is when claude started on what it's
// answering now, and steps what it has done on that so far (see claudeSteps.main.ts);
// permissions are what it waits on you to allow or deny, the oldest first (see
// permissionRequests.main.ts); answers are what it has answered that the tab's
// conversation hasn't been saved with yet (see SessionStore.onChatSaved in
// ClaudeInput.main.ts), and answerNumbering gives each of its answers its ID; finished
// says whether it's done; stopping, whether you've stopped what it's answering now, whose
// answer hasn't come yet (see 'claude:stop' in ClaudeInput.main.ts); steer(id, content)
// steers a message into it while it works (see MessageSending.steer); interrupt() stops
// what it's answering now; answerPermission(requestId, decision) answers one of its
// permissions (see 'claude:answer-permission' in ClaudeInput.main.ts); and
// answerQuestions(requestId, reply) answers the questions one of them asks (see
// 'claude:answer-questions').
export interface Run {
  tabId: number;
  turnStartedAt: number;
  steps: Step[];
  permissions: PermissionRequest[];
  answers: Answer[];
  answerNumbering: AnswerNumbering;
  finished: boolean;
  stopping: boolean;
  steer: ((id: string, content: MessageContent) => void) | null;
  interrupt: (() => void) | null;
  answerPermission: ((requestId: string, decision: PermissionDecision) => boolean) | null;
  answerQuestions: ((requestId: string, reply: QuestionsReply) => boolean) | null;
}
