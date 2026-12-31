import type { ModelPick } from './ModelPick.ts';
import type { WrittenMessage } from './WrittenMessage.ts';

// A message as the text box hands it over, before it has an ID in the chat's queue (see
// QueuedMessage, which extends it): its text and files (see WrittenMessage), the permission
// mode picked for it (see PermissionModes), and the model and effort level picked for it
// (pick), which a message queued before the app had them goes without, as if neither were
// picked. released says it was waiting when you stopped Claude, so it goes at once with the
// others that were (see MessageQueue in src/components/claude-input/lib/message-queue/). sentAt
// is on the first alone, once Claude has nothing else to do in the session and the message is
// in line to go to it, as it stays until it's the session's turn to run (see
// ConcurrencyManager): when you sent it, or when it came first in the queue (a Date.now()
// time). The conversation shows it from then on, rather than the queue.
export interface MessageToQueue extends WrittenMessage {
  permissionMode: string;
  pick?: ModelPick;
  released?: boolean;
  sentAt?: number;
}
