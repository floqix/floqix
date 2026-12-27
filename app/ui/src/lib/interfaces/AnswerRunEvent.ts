import type { Answer } from '../bridge.ts';

// The event that tells the page of an answer from a run (see RunEvent): the run's ID
// (runId) and the answer.
export interface AnswerRunEvent {
  type: 'answer';
  runId: string;
  answer: Answer;
}
