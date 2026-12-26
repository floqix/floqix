import type { AttachedFile } from './AttachedFile.ts';
import type { ModelPick } from './ModelPick.ts';
import type { PermissionMode } from '../bridge.ts';

// What's in a chat's text box: what you're writing, the files attached to it, the
// permission mode picked, and the model and effort level picked (pick; see TextBox).
export interface Draft {
  text: string;
  files: AttachedFile[];
  permissionMode: PermissionMode;
  pick: ModelPick;
}
