import type { AttachedFile } from './AttachedFile.ts';
import type { PermissionMode } from '../bridge.ts';

// What's in a chat's text box: what you're writing, the files attached to it, and the
// permission mode picked (see TextBox).
export interface Draft {
  text: string;
  files: AttachedFile[];
  permissionMode: PermissionMode;
}
