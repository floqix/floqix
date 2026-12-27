import type { PermissionMode } from '../../../../lib/bridge.ts';

// The permission mode that allowing something for the session switched Claude to (mode), such as
// Accept Edits for every edit, for the text box to take for the chat's later messages (see takeMode
// in textBoxContents.ts), with the ID of the request you allowed (id), so it takes each only once.
export interface SwitchedMode {
  id: string;
  mode: PermissionMode;
}
