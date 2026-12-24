import type { ChatMessage, Step } from '@/lib/bridge.ts';

// A demo's conversation as it is now: its messages; since when Claude has been working on
// the latest (a Date.now() time), or null while it isn't; the steps it has taken on it so
// far; and the message waiting in the text box to be sent, if any.
export interface ConversationState {
  messages: ChatMessage[];
  workingSince: number | null;
  steps: Step[];
  draft: string;
}
