// Runs in the main process (see the top of main.ts): your permission for what Claude does in each
// tab's session. SessionPermissions keeps what you've allowed for the rest of each session (see
// SessionGrants), by its tab's ID, until the tab is deleted or the app quits, as it holds beyond the
// claude that the tab's chat works with now, which forgets what its session was allowed when it
// ends. What that claude waits on you to allow or deny goes with the claude (see PendingPermissions).
import type { AppMcpServer } from '../../../../../lib/app-mcp-server/appMcpServer.main.ts';
import type { KeptGrants } from '../../interfaces/KeptGrants.main.ts';
import type { ClaudeWorkplace } from '../interfaces/ClaudeWorkplace.main.ts';
import { PendingPermissions } from './pending-permissions/pendingPermissions.main.ts';
import type { PermissionAnsweringClaude } from './PermissionAnsweringClaude.main.ts';
import { SessionGrants } from './sessionGrants.main.ts';

export class SessionPermissions {
  // What you've allowed for the rest of each tab's session, by the tab's ID.
  private static readonly grants = new Map<number, SessionGrants>();

  // What claude, which the chat of the tab with the ID tabId works with, waits on you to allow or
  // deny: nothing yet. claude was started with the app's own MCP server (appServer), and works at
  // workplace. onAsk is called each time the chat has another request to show you.
  static pendingFor(tabId: number, claude: PermissionAnsweringClaude, appServer: AppMcpServer, workplace: ClaudeWorkplace, onAsk: () => void) {
    return new PendingPermissions(claude, appServer, SessionPermissions.grantsOf(tabId), workplace, onAsk);
  }

  // The folders you've allowed Claude for the rest of the session of the tab with the ID
  // tabId that are still there, for a claude its chat starts to be started with, as --add-dir
  // takes them.
  static allowedFolders(tabId: number) {
    return SessionPermissions.grantsOf(tabId).grantedFolders();
  }

  // claude's arguments that start a claude for the chat of the tab with the ID tabId with the
  // rules you've allowed for the rest of its session.
  static ruleArgs(tabId: number) {
    return SessionPermissions.grantsOf(tabId).grantArgs();
  }

  // What you've allowed for the rest of the session of the tab with the ID tabId, to keep while
  // the app is closed.
  static kept(tabId: number): KeptGrants {
    return SessionPermissions.grantsOf(tabId).kept();
  }

  // Has the session of the tab with the ID tabId, which the app takes up as it opens again,
  // allow what was kept of it (kept).
  static takeUp(tabId: number, kept: KeptGrants) {
    SessionPermissions.grants.set(tabId, new SessionGrants(kept));
  }

  // Forgets what you've allowed for the session of the tab with the ID tabId, as when the tab
  // is deleted.
  static forget(tabId: number) {
    SessionPermissions.grants.delete(tabId);
  }

  // What you've allowed for the rest of the session of the tab with the ID tabId, kept from the
  // first time it's asked for.
  private static grantsOf(tabId: number) {
    const grants = SessionPermissions.grants.get(tabId) ?? new SessionGrants();
    SessionPermissions.grants.set(tabId, grants);
    return grants;
  }
}
