import type { MessageToQueue } from './MessageToQueue.ts';

// A message waiting its turn in a chat's queue (see ClaudeInput), with its ID there (id),
// and the rest as the text box handed it over (see MessageToQueue).
export interface QueuedMessage extends MessageToQueue {
  id: string;
}
