import { PermissionMode } from './permissionMode.ts';

// Bypass Permissions: every permission check is skipped, so Claude acts without asking at all.
export class BypassPermissionsMode extends PermissionMode {
  readonly text = 'bypassPermissions';
}
