import { PermissionMode } from './permissionMode.ts';

// Auto: a model classifier approves or denies each action that would otherwise ask.
export class AutoMode extends PermissionMode {
  readonly text = 'auto';
}
