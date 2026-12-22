import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { McpServer } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';

// What the page knows of the MCP servers: yours, as claude last said them, or undefined
// until it has; why claude couldn't say, when it couldn't; whether it's being asked now;
// and the system MCP servers, none until they're read.
type Lists = { yours: McpServer[] | undefined; problem: string | undefined; checking: boolean; system: McpServer[] };

// How much a server of yours needs a look, for the mark on the page's MCP servers tab
// (see SkillsPageTabs): one can't connect, or one waits for you to sign in.
export type McpAttention = 'failed' | 'needs-sign-in';

// The Skills page's MCP servers: yours, which claude says it has, each connected, failed
// or waiting for you to sign in, asked as the page opens and whenever you ask again (see
// SkillsPage.main.ts), which takes a few seconds, as claude connects to each; and the
// system MCP servers, which come with the app. One McpServerLists keeps them for the page,
// made for it by useMcpServerLists.
export class McpServerLists {
  private lists: Lists = { yours: undefined, problem: undefined, checking: true, system: [] };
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

  // The system MCP servers, none until they're read.
  system() {
    return this.lists.system;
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

  // Reads the system MCP servers and asks claude for yours, until the function this gives
  // is called, as the page closes, after which an answer that comes is passed over.
  private read() {
    this.open = true;
    window.skills
      .loadSystemMcpServers()
      .then((system) => {
        if (this.open) this.change({ system });
      })
      .catch((error: unknown) => console.error("Couldn't read the system MCP servers:", error));
    this.check();
    return () => {
      this.open = false;
    };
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
