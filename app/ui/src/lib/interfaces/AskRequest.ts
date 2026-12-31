import type { ForkPoint } from './ForkPoint.ts';
import type { ModelPick } from './ModelPick.ts';

// A prompt sent from the chat of the tab with the ID tabId, in a new run with the page's
// ID for it (runId, a crypto.randomUUID()). sessionId continues claude's conversation, or
// is left out for a new one, which starts as a fork of another session when forkFrom says
// where (see ForkPoint), or else empty. It goes in the permission mode picked for it (one of
// PermissionModes.ALL's texts, in src/components/claude-input/lib/permission-mode/), with the
// model and effort level picked for it (pick). files are the paths on disk of the files
// attached to it, and cwd the folder of the session's project, or of a fork's own worktree,
// or left out to start claude where the app started. formerFolders are, for a fork with a
// worktree, the folders its conversation worked in before it was forked into cwd, and empty
// for any other. hostId is the ID of the host the session's project is on, whose claude
// answers, with cwd a folder there, or left out for a session on the local machine. sentAt is
// when you sent it, or when it came to go next (a Date.now() time), which gives the session its
// place in line when it has to wait its turn to run (see ConcurrencyManager).
export interface AskRequest {
  runId: string;
  tabId: number;
  prompt: string;
  sessionId?: string;
  forkFrom?: ForkPoint;
  permissionMode: string;
  pick: ModelPick;
  files: string[];
  cwd?: string;
  formerFolders: string[];
  hostId?: number;
  sentAt: number;
}
