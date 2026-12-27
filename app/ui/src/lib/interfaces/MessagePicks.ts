import type { ModelPick } from './ModelPick.ts';
import type { PermissionMode } from '../bridge.ts';

// What a chat's next message goes with (see NextMessagePicks): the permission mode, and the
// model and effort level (pick), as picked in its text box (see Draft).
export interface MessagePicks {
  permissionMode: PermissionMode;
  pick: ModelPick;
}
