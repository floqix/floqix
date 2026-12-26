import type { PermissionAnswer } from './PermissionAnswer.ts';
import type { QuestionsAnswer } from './QuestionsAnswer.ts';
import type { QueuedMessage } from './QueuedMessage.ts';

// Your answer to something Claude waits on you for (answer), which Claude gets only once
// it's the session's turn to run, as its project runs as many sessions as it may (see
// ConcurrencyLimit). An answer in your own words is one you sent from the text box
// (message), which goes back there when you stop Claude instead, or in the queue when
// claude no longer waits on it (see giveAnswer in ClaudeInput.tsx).
export interface HeldAnswer {
  answer: PermissionAnswer | QuestionsAnswer;
  message?: Omit<QueuedMessage, 'id'>;
}
