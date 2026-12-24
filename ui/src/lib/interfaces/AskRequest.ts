import type { ForkPoint } from './ForkPoint.ts';
import type { ModelPick } from './ModelPick.ts';
import type { PermissionMode } from '../bridge.ts';

// A prompt sent from the chat of the tab numbered tabId, in a new run with the page's ID
// for it (runId, a crypto.randomUUID()). sessionId continues claude's conversation, or is
// null for a new one, which starts as a fork of another session when forkFrom says where
// (see ForkPoint), or else empty. It goes in the permission mode picked for it, with the
// model and effort level picked for it (pick). files are the paths on disk of the files
// attached to it, and cwd the folder of the session's project, or of its own worktree for
// a fork, or null to start claude where the app started. formerFolders are the folders a
// fork's conversation worked in before it was forked into cwd, and empty for any other.
// hostId is the number of the host the session's project is on, whose claude answers,
// with cwd a folder there, or null for a session on the local machine.
export interface AskRequest {
  runId: string;
  tabId: number;
  prompt: string;
  sessionId: string | null;
  forkFrom: ForkPoint | null;
  permissionMode: PermissionMode;
  pick: ModelPick;
  files: string[];
  cwd: string | null;
  formerFolders: string[];
  hostId: number | null;
}
