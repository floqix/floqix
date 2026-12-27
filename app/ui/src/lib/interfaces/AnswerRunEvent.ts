import type { Answer } from './Answer.ts';
import type { RunEvent } from './RunEvent.ts';

// An answer from the run with the ID runId.
export interface AnswerRunEvent extends RunEvent {
  type: 'answer';
  runId: string;
  answer: Answer;
}
