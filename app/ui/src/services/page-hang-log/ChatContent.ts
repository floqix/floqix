import type { ChatMessage } from '../../lib/interfaces/ChatMessage.ts';
import type { Step } from '../../lib/interfaces/Step.ts';

// What a chat has to show: its conversation's messages, and the steps of the turn under way (turn),
// left out while Claude isn't working.
export interface ChatContent {
  messages: ChatMessage[];
  turn?: Step[];
}
