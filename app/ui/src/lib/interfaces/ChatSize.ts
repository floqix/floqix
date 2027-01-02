import type { StepCount } from './StepCount.ts';

// How much there is in a chat: its conversation's messages, with the steps in them, and the
// steps of the turn under way (turn), which is left out while Claude isn't working.
export interface ChatSize extends StepCount {
  messages: number;
  turn?: StepCount;
}
