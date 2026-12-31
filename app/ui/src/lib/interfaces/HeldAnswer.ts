import type { MessageToQueue } from './MessageToQueue.ts';
import type { RequestAnswer } from './RequestAnswer.ts';

// Your answer to something Claude waits on you for (answer), a PermissionAnswer or a
// QuestionsAnswer, which claude gets once it's the session's turn to run, in a project with a
// limit on its concurrent sessions (see ConcurrencyManager). An answer in your own words is one
// you sent from the text box (message), which goes back there when you stop Claude instead, or
// in the queue when claude no longer waits on it (see giveAnswer in ClaudeInput.tsx).
export interface HeldAnswer {
  answer: RequestAnswer;
  message?: MessageToQueue;
}
