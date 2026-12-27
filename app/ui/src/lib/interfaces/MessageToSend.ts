import type { ModelPick } from './ModelPick.ts';
import type { WrittenMessage } from './WrittenMessage.ts';
import type { PermissionMode } from '../bridge.ts';

// A message for Claude as the text box hands it over, before it has a place in a chat's
// queue (see QueuedMessage): what you wrote (see WrittenMessage), the permission mode picked
// for it, and the model and effort level picked for it (pick), which a message queued before
// the app had them goes without, as if neither were picked. released and sentAt are as in
// QueuedMessage.
export interface MessageToSend extends WrittenMessage {
  permissionMode: PermissionMode;
  pick?: ModelPick;
  released?: boolean;
  sentAt?: number;
}
