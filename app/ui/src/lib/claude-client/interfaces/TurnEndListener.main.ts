import type { StreamMessage } from './StreamMessage.main.ts';

// What hears of the end of a claude's turns, from its ClaudeClient (see ClaudeListener, which
// hears of all else too): claude has ended its turn, with result.
export interface TurnEndListener {
  turnEnded(result: StreamMessage): void;
}
