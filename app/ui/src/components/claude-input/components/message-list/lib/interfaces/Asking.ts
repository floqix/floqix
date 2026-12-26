import type { PermissionAnswer, PermissionRequest, QuestionsAnswer, SendResult } from '../../../../../../lib/bridge.ts';

// What Claude waits on you to answer in the run working now (requests: claude's
// requests for the questions it asks you; see QuestionStep), and the run's ID, for the
// turn under way to ask them, and what takes your answer (onAnswer).
export interface Asking {
  requests: PermissionRequest[];
  runId: string | null;
  onAnswer?: (answer: PermissionAnswer | QuestionsAnswer) => Promise<SendResult>;
}
