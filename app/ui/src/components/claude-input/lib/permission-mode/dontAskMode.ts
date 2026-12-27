import { PermissionMode } from './permissionMode.ts';

// Don't Ask: anything that would ask for permission is denied, unless a rule already allows it.
export class DontAskMode extends PermissionMode {
  readonly text = 'dontAsk';
}
