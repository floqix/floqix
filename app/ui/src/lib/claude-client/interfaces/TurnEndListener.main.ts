import type { StreamMessage } from './StreamMessage.main.ts';

// What hears when a claude ends its turn, from its ClaudeClient: all a one-off claude listens
// for (see OneOffClaude), and part of what any other does (see ClaudeListener).
export interface TurnEndListener {
  // claude has ended its turn, with result.
  turnEnded(result: StreamMessage): void;
}
