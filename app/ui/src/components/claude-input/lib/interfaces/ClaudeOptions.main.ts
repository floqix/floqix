import type { ForkPoint, ModelPick, PermissionMode } from '../../../../lib/bridge.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';

// The options that a chat's claude answers a message with, as the Claude Agent SDK's options
// say them for its own.
export interface ClaudeOptions {
  // The session's folder, which claude works in: on the host the session is on, or undefined,
  // on the local machine alone, for a session in no project, whose claude works in the folder
  // the app started in.
  cwd: string | undefined;
  // The host the session is on, or undefined for one on the local machine.
  host: HostClient | undefined;
  // The permission mode the message goes in, and the model and effort level picked for it.
  permissionMode: PermissionMode;
  pick: ModelPick;
  // The session it resumes, the one of the chat's last answer, or null for a new one; and for
  // the first message of a fork, where the fork starts from, or else null (see
  // ClaudeSession.args).
  sessionId: string | null;
  forkFrom: ForkPoint | null;
}
