// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: which projects' sessions may read what was said in another project's, as you've
// allowed (see ProjectAccess). The app's own MCP server goes by it when the Claude of a session
// reads another (see ReadSessionTool in app-mcp-server/), and adds to it once you allow what
// Claude asks for (see RequestAccessTool, beside it). It's read from the saved sessions each
// time, as you may revoke it while Claude works.
import type { SessionStore } from '../services/session-store/sessionStore.main.ts';
import type { ProjectAccess } from './bridge.ts';

export class SavedProjectAccess {
  // How the saved sessions are read, and how what you've allowed is saved with them (see
  // SessionStore in sessionStore.main.ts).
  private readonly savedTabs: typeof SessionStore.savedTabs;
  private readonly save: (access: ProjectAccess) => void;

  constructor(savedTabs: typeof SessionStore.savedTabs, save: (access: ProjectAccess) => void) {
    this.savedTabs = savedTabs;
    this.save = save;
  }

  // Whether the sessions in the project whose ID is readerId may read those in the one whose
  // ID is projectId, each left out for the sessions in no project: they always may read their
  // own.
  allows(readerId?: number, projectId?: number) {
    if (readerId === projectId) return true;
    return (this.savedTabs()?.projectAccess ?? []).some((access) => access.readerId === readerId && access.projectId === projectId);
  }

  // Lets the sessions in the project whose ID is readerId read those in the one whose ID is
  // projectId, as you've just allowed.
  allow(readerId?: number, projectId?: number) {
    if (!this.allows(readerId, projectId)) this.save({ readerId, projectId });
  }
}
