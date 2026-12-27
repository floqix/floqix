import { PermissionMode } from './permissionMode.ts';

// Manual: Claude Code's default mode, where anything risky needs approval, which claude calls
// 'default' once it runs.
export class ManualMode extends PermissionMode {
  readonly text = 'manual';

  override get claudeName() {
    return 'default';
  }
}
