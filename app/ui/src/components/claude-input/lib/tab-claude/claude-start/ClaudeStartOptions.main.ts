import type { ForkPoint, ModelPick, PermissionMode } from '../../../../../lib/bridge.ts';
import type { AppMcpServer } from '../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import type { HostConnection } from '../../../../../lib/host-clients/host-client/host-connection/hostConnection.main.ts';
import type { SessionGrants } from '../../sessionGrants.main.ts';

// What the claude that a tab's chat works with starts with (see ClaudeStart).
export interface ClaudeStartOptions {
  tabId: number;
  // The folder it works in, or undefined for the one the app started in.
  cwd: string | undefined;
  // The connection to the host it runs on, or undefined for one on the local machine.
  host: HostConnection | undefined;
  permissionMode: PermissionMode;
  // The model and effort level picked for its first message.
  pick: ModelPick;
  // The session it resumes, or null for a new one, and where in that session it forks from,
  // or null when it doesn't fork (see ClaudeSession.args).
  sessionId: string | null;
  forkFrom: ForkPoint | null;
  // What you've allowed for the tab's session.
  grants: SessionGrants;
  // The app's own MCP server.
  appServer: AppMcpServer;
  // The folder with the skills installed in the tab's session.
  skillsFolder: string;
}
