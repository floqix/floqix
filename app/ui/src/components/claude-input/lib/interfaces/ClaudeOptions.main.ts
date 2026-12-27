import type { ModelPick, PermissionMode } from '../../../../lib/bridge.ts';
import type { HostClient } from '../../../../lib/host-clients/host-client/hostClient.main.ts';
import type { ResumedSession } from './ResumedSession.main.ts';

// The options that a chat's claude answers a message with, as the Claude Agent SDK's options
// say them for its own, with the session it goes on in (see ResumedSession).
export interface ClaudeOptions extends ResumedSession {
  // The session's folder, which claude works in: on the host the session is on, or undefined,
  // on the local machine alone, for a session in no project, whose claude works in the folder
  // the app started in.
  cwd?: string;
  // The host the session is on, or undefined for one on the local machine.
  host?: HostClient;
  // The permission mode the message goes in, and the model and effort level picked for it.
  permissionMode: PermissionMode;
  pick: ModelPick;
}
