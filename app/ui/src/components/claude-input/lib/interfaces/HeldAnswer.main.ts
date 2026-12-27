import type { AnswerContent } from '../../../../lib/bridge.ts';

// The answer a chat's claude held back at the end of its last turn (answer), as it went
// straight on to another, and when it was held back (at, a Date.now() time).
export interface HeldAnswer {
  answer: AnswerContent;
  at: number;
}
