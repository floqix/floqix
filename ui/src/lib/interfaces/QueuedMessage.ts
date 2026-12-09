import type { SentFile } from './SentFile.ts';
import type { PermissionMode } from '../bridge.ts';

// A message waiting its turn in a chat's queue (see ClaudeInput), as the text box handed
// it over: its text and files, and the permission mode picked for it.
export interface QueuedMessage {
  id: string;
  text: string;
  files: SentFile[];
  permissionMode: PermissionMode;
}
