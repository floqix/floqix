import type { PermissionResult } from './PermissionResult.main.ts';

// An answer that keeps a tool call from going ahead (see PermissionResult), which claude tells
// Claude with message, and with interrupt, claude ends its turn there.
export interface DenyPermissionResult extends PermissionResult {
  behavior: 'deny';
  message: string;
  interrupt: boolean;
}
