import type { ToolInput } from '../../interfaces/ToolInput.ts';
import type { PermissionResult } from './PermissionResult.main.ts';
import type { PermissionUpdate } from './PermissionUpdate.main.ts';

// An answer that lets a tool call go ahead (see PermissionResult), called with updatedInput,
// and what updatedPermissions change, if anything, holds from then on.
export interface AllowPermissionResult extends PermissionResult {
  behavior: 'allow';
  updatedInput: ToolInput;
  updatedPermissions?: PermissionUpdate[];
}
