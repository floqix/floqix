import type { SentFile } from './SentFile.ts';
import type { PermissionMode } from '../bridge.ts';

// A message waiting its turn in a chat's queue (see ClaudeInput), as the text box handed
// it over: its text and files, and the permission mode picked for it. released says it
// was waiting when you stopped Claude, so it goes at once with the others that were (see
// QueueRelease in src/components/claude-input/lib/queueRelease.ts).
export interface QueuedMessage {
  id: string;
  text: string;
  files: SentFile[];
  permissionMode: PermissionMode;
  released?: boolean;
}
