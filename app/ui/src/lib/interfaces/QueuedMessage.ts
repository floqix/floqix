import type { MessageToSend } from './MessageToSend.ts';

// A message waiting its turn in a chat's queue (see ClaudeInput), as the text box handed
// it over (see MessageToSend), with the ID the queue gave it: its text and files, the
// permission mode picked for it, and the model and effort level picked for it (pick),
// which a message queued before the app had them goes without, as if neither were picked.
// released says it was waiting when you stopped Claude, so it goes at once with the others
// that were (see MessageQueue in src/components/claude-input/lib/message-queue/). sentAt
// is on the first alone, once Claude has nothing else to do in the session and the message
// waits for the session's turn to run (see ConcurrencyLimit): when you sent it, or when it
// came first in the queue (a Date.now() time). The conversation shows it from then on,
// rather than the queue.
export interface QueuedMessage extends MessageToSend {
  id: string;
}
