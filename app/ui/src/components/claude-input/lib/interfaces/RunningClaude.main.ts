import type { PermissionDecision } from '../../../../lib/bridge.ts';
import type { MessageContent } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { QuestionsReply } from '../askedQuestions.main.ts';

// The claude that works on a run, as the run hands it what you do meanwhile (see ClaudeRun, and
// TabClaude, which is one).
export interface RunningClaude {
  // Takes a message steered into the run (content), with the page's ID id, which it answers
  // with the rest.
  steer(id: string, content: MessageContent): void;
  // Stops what it's answering.
  interrupt(): void;
  // Takes your answer (decision) to its permission request with the ID requestId, and says
  // whether it waited on it.
  answerPermission(requestId: string, decision: PermissionDecision): boolean;
  // Takes your answer (reply) to the questions it asks in its request with the ID requestId,
  // and says whether it waited on it.
  answerQuestions(requestId: string, reply: QuestionsReply): boolean;
}
