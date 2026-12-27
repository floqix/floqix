import { PermissionMode } from './permissionMode.ts';

// Accept Edits: file edits go through without asking.
export class AcceptEditsMode extends PermissionMode {
  readonly text = 'acceptEdits';
}
