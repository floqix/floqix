import type { SavedProjectAccess } from '../../../services/session-store/savedProjectAccess.main.ts';
import type { SavedTasks } from '../../../services/session-store/savedTasks.main.ts';
import type { AllSessions } from '../../allSessions.main.ts';

// What the app's own MCP server is made with for a session (see AppMcpServer): the session's ID
// (tabId), among all of the app's (sessions), which projects' sessions may read those in another
// (access), the tasks on the Tasks page (tasks), and whether the session is on a host (onHost),
// which it isn't when that's left out.
export interface AppMcpServerOptions {
  tabId: number;
  sessions: AllSessions;
  access: SavedProjectAccess;
  tasks: SavedTasks;
  onHost?: boolean;
}
