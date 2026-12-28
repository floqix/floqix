// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every session the app has, in every project and wherever it runs, as it is now,
// which the app's own MCP server tells the Claude of any session of (see ListSessionsTool in
// app-mcp-server/). The sessions, and the projects and hosts they're in, are read from what
// the page has saved each time, as they change while Claude works. Whether Claude is at work
// in one, or waits on you there, isn't saved, as it ends with the app, so it's asked of what
// runs the chats' claudes (activityOf), as is what has been said in one (conversationOf).
import type { SessionStore } from '../services/session-store/sessionStore.main.ts';
import type { Tab } from './bridge.ts';
import type { ClaudeActivity } from './interfaces/ClaudeActivity.ts';
import type { ConversationNow } from './interfaces/ConversationNow.main.ts';
import type { HostConnectionStatus } from './interfaces/HostConnectionStatus.main.ts';

export class AllSessions {
  // How the saved sessions are read (see SessionStore in sessionStore.main.ts), what Claude
  // is doing in one now, by its tab's ID (see TabClaude), the app's connection to a host, by
  // its ID, when it has one, or none, as a map's get gives it (see HostClients), and what
  // has been said in a session, by its tab's ID (see ChatRuns).
  private readonly savedTabs: typeof SessionStore.savedTabs;
  private readonly activityOf: (tabId: number) => ClaudeActivity;
  readonly connectionTo: ReadonlyMap<number, HostConnectionStatus>['get'];
  readonly conversationOf: (tabId: number) => ConversationNow;

  constructor(
    savedTabs: typeof SessionStore.savedTabs,
    activityOf: (tabId: number) => ClaudeActivity,
    connectionTo: ReadonlyMap<number, HostConnectionStatus>['get'],
    conversationOf: (tabId: number) => ConversationNow,
  ) {
    this.savedTabs = savedTabs;
    this.activityOf = activityOf;
    this.connectionTo = connectionTo;
    this.conversationOf = conversationOf;
  }

  // Every session, in the order the sidebar has them. One that waits its turn with your
  // answer waits on you no more (see WaitInLine).
  all(): Tab[] {
    return (this.savedTabs()?.tabs ?? []).map((tab) => {
      const { working, hasBackgroundWork, asking } = this.activityOf(tab.id);
      return { ...tab, working, hasBackgroundWork, asking: asking && !tab.waiting?.answered };
    });
  }

  // The projects, in the order the sidebar has them on each machine.
  projects() {
    return this.savedTabs()?.projects ?? [];
  }

  // The containers and SSH hosts, in the order they were added.
  hosts() {
    return this.savedTabs()?.hosts ?? [];
  }

  // The tasks, which a session may work on one of (see taskId in Tab).
  tasks() {
    return this.savedTabs()?.tasks ?? [];
  }
}
