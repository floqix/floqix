// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: every session the app has, in every project and wherever it runs, as it is now,
// which the app's own MCP server tells the Claude of any session of (see ListSessionsTool in
// app-mcp-server/). The sessions, and the projects and hosts they're in, are read from what
// the page has saved each time, as they change while Claude works. Whether Claude is at work
// in one, or waits on you there, isn't saved, as it ends with the app, so it's asked of what
// runs the chats' claudes (activityOf), as is what has been said in one (conversationOf).
import type { SavedTabs, Tab } from './bridge.ts';
import type { ConversationNow } from './interfaces/ConversationNow.main.ts';
import type { HostConnection } from './host-clients/host-client/host-connection/hostConnection.main.ts';

export class AllSessions {
  // How the saved sessions are read (see SessionStore in sessionStore.main.ts), what Claude
  // is doing in one now, by its tab's ID (see TabClaude), the app's connection to a host, by
  // its ID, when it has one (see HostConnections), and what has been said in a session, by its
  // tab's ID (see ChatRuns).
  private readonly savedTabs: () => SavedTabs | undefined;
  private readonly activityOf: (tabId: number) => Pick<Tab, 'working' | 'asking'>;
  readonly connectionTo: (hostId: number) => Pick<HostConnection, 'status' | 'offlineSince'> | undefined;
  readonly conversationOf: (tabId: number) => ConversationNow;

  constructor(
    savedTabs: () => SavedTabs | undefined,
    activityOf: (tabId: number) => Pick<Tab, 'working' | 'asking'>,
    connectionTo: (hostId: number) => Pick<HostConnection, 'status' | 'offlineSince'> | undefined,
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
      const { working, asking } = this.activityOf(tab.id);
      return { ...tab, projectId: tab.projectId ?? null, working, asking: asking && !tab.waiting?.answered };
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
