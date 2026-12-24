import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { McpServer, McpServerChange } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';

// What the page knows of the MCP servers: yours, as claude last said them, or undefined
// until it has; why claude couldn't say, when it couldn't; whether it's being asked now;
// those removed, which Claude Code's settings now block; and the system MCP servers. The
// removed and the system ones are none until they're read.
type Lists = { yours: McpServer[] | undefined; problem: string | undefined; checking: boolean; removed: McpServer[]; system: McpServer[] };

// How much a server of yours needs a look, for the indicator on the page's MCP servers
// tab (see SkillsPageTabs): one failed to connect, or one waits for you to sign in.
export type McpAttention = 'failed' | 'needs-sign-in';

// The Skills page's MCP servers: yours, which claude says it has, each connected, failed
// or waiting for you to sign in, asked as the page opens and whenever you ask again (see
// SkillsPage.main.ts), which takes a few seconds, as claude connects to each; those
// removed, which your Claude Code settings now block, read as the page opens and as one is
// removed; and the system MCP servers, which come with the app. It removes a server of
// yours, and puts a removed one back. One McpServerLists keeps them for the page, made
// for it by useMcpServerLists.
export class McpServerLists {
  private lists: Lists = { yours: undefined, problem: undefined, checking: true, removed: [], system: [] };
  private readonly listeners = new Set<() => void>();
  // Numbers each check, so that only the latest one's answer is taken (see check).
  private readonly checks = new IdSource();
  private latest = 0;
  // Whether the page is open: an answer that comes once it has closed is passed over.
  private open = false;

  // The lists of the page that calls it, made once for it, read as it opens, which draws
  // the page again each time they change.
  static useMcpServerLists() {
    const made = useRef<McpServerLists | null>(null);
    made.current ??= new McpServerLists();
    const lists = made.current;
    useSyncExternalStore(lists.subscribe, lists.snapshot);
    useEffect(() => lists.read(), [lists]);
    return lists;
  }

  // A name for a server that tells it from every other on the page, such as for the one
  // whose details are open: its name, after where it comes from, as one of yours may have
  // the name of one that comes with the app.
  static keyOf(server: McpServer) {
    return `${server.scope}:${server.name}`;
  }

  // The servers in list that match a search (query: the words looked for in their names,
  // what they run, what they're for and where they are), in their order.
  static matching(list: McpServer[], query: string) {
    const needle = query.trim().toLowerCase();
    return list.filter((server) => `${server.name} ${server.runs} ${server.description ?? ''} ${server.place}`.toLowerCase().includes(needle));
  }

  // Your servers, A to Z, as claude last said them, or undefined until it has, or when it
  // couldn't.
  servers() {
    return this.lists.yours;
  }

  // Why claude couldn't say which servers it has, when it couldn't.
  problem() {
    return this.lists.problem;
  }

  // Whether claude is being asked which servers it has now.
  checking() {
    return this.lists.checking;
  }

  // The servers removed, which Claude Code's settings now block, A to Z, none until
  // they're read.
  removed() {
    return this.lists.removed;
  }

  // The system MCP servers, none until they're read.
  system() {
    return this.lists.system;
  }

  // Removes server from Claude Code, for every session (see McpServerRemoval in
  // lib/mcp-server-removal/mcpServerRemoval.main.ts), and once it's done, takes it out of
  // your servers and reads the removed ones again, as a server that comes out of no
  // settings is now blocked in them, and among them. Resolves with what came of it.
  async remove(server: McpServer): Promise<McpServerChange> {
    const change = await McpServerLists.asked(() => window.skills.removeMcpServer(server), "Floqix couldn't remove it.");
    if (change.problem || !this.open) return change;
    const key = McpServerLists.keyOf(server);
    this.change({ yours: this.lists.yours?.filter((each) => McpServerLists.keyOf(each) !== key) });
    this.readRemoved();
    return change;
  }

  // Has Claude Code load a removed server again, and once it's done, lists it among
  // yours as connecting, and asks claude again for every server, which says how it is.
  // Resolves with what came of it.
  async putBack(server: McpServer): Promise<McpServerChange> {
    const change = await McpServerLists.asked(() => window.skills.putBackMcpServer(server.name), "Floqix couldn't put it back.");
    if (change.problem || !this.open) return change;
    const connecting: McpServer = { ...server, status: 'connecting' };
    this.change({
      removed: this.lists.removed.filter((each) => each.name !== server.name),
      yours: [...(this.lists.yours ?? []), connecting].sort((a, b) => a.name.localeCompare(b.name)),
    });
    this.check();
    return change;
  }

  // What came of a change asked of the main process (asking): what it answered, or, when
  // the asking itself failed, why it couldn't be done (failed).
  private static async asked(asking: () => Promise<McpServerChange>, failed: string): Promise<McpServerChange> {
    try {
      return await asking();
    } catch (error: unknown) {
      console.error(failed, error);
      return { problem: failed };
    }
  }

  // How much a server of yours needs a look, the worst first, or undefined when none does.
  attention(): McpAttention | undefined {
    const yours = this.lists.yours ?? [];
    if (yours.some((server) => server.status === 'failed')) return 'failed';
    if (yours.some((server) => server.status === 'needs-sign-in')) return 'needs-sign-in';
    return undefined;
  }

  // Asks claude again which servers it has, keeping what it said last on screen until it
  // answers.
  readonly check = () => {
    const id = this.checks.newId();
    this.latest = id;
    this.change({ checking: true });
    window.skills
      .checkMcpServers()
      .then((check) => {
        if (!this.open || id !== this.latest) return;
        this.change(check.servers ? { yours: check.servers, problem: undefined, checking: false } : { yours: undefined, problem: check.problem, checking: false });
      })
      .catch((error: unknown) => {
        console.error("Couldn't check the MCP servers:", error);
        if (this.open && id === this.latest) this.change({ checking: false });
      });
  };

  // Reads the system MCP servers and the removed ones, and asks claude for yours, until the
  // function this gives is called, as the page closes, after which an answer that comes is
  // passed over.
  private read() {
    this.open = true;
    window.skills
      .loadSystemMcpServers()
      .then((system) => {
        if (this.open) this.change({ system });
      })
      .catch((error: unknown) => console.error("Couldn't read the system MCP servers:", error));
    this.readRemoved();
    this.check();
    return () => {
      this.open = false;
    };
  }

  // Reads the servers removed, which Claude Code's settings now block.
  private readRemoved() {
    window.skills
      .loadRemovedMcpServers()
      .then((removed) => {
        if (this.open) this.change({ removed });
      })
      .catch((error: unknown) => console.error("Couldn't read the removed MCP servers:", error));
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.lists;

  private change(what: Partial<Lists>) {
    this.lists = { ...this.lists, ...what };
    for (const listener of this.listeners) listener();
  }
}
