import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { McpServer } from '@/lib/bridge';
import type { McpAttention } from '@/components/skills-page/lib/mcpServerLists';
import { DemoServers } from './demoServers';
import { RemovalWords } from './removalWords';

// What a demo's list holds: your servers now, A to Z; the connectors removed, which Claude
// Code blocks rather than forgets, A to Z; the names of the servers turned off; and the
// server just removed, while Undo is offered for it.
type DemoState = { yours: McpServer[]; removed: McpServer[]; off: string[]; undoable: McpServer | undefined };

// The pretend MCP servers of one demo (see DemoServers), as you remove them, put them back,
// turn them off and on, or start over: one DemoServerList for each demo, made for it by
// useDemoServerList, which draws the demo again each time it changes. Nothing reaches
// claude or any settings.
export class DemoServerList {
  // How long Undo is offered for a server just removed.
  private static readonly UNDO_MS = 8000;

  private static readonly START: DemoState = { yours: DemoServers.YOURS, removed: [], off: [], undoable: undefined };

  private state = DemoServerList.START;
  private readonly listeners = new Set<() => void>();
  // Takes Undo away once it has been offered for UNDO_MS.
  private undoTimer: ReturnType<typeof setTimeout> | undefined;

  // The list of the demo that calls it, made once for it.
  static useDemoServerList() {
    const made = useRef<DemoServerList | null>(null);
    made.current ??= new DemoServerList();
    const list = made.current;
    useSyncExternalStore(list.subscribe, list.snapshot);
    useEffect(() => () => list.stopOfferingUndo(), [list]);
    return list;
  }

  // The servers in list, A to Z, as the page lists them.
  private static sorted(list: McpServer[]) {
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }

  // Your servers, A to Z, turned off or not.
  servers() {
    return this.state.yours;
  }

  // The connectors removed, which Put back brings back, A to Z.
  removedServers() {
    return this.state.removed;
  }

  // Whether server is turned off.
  isOff(server: McpServer) {
    return this.state.off.includes(server.name);
  }

  // The server just removed, while Undo is offered for it.
  undoable() {
    return this.state.undoable;
  }

  // How much a server of yours that's on needs a look, as the page's tab marks it: one
  // can't connect, or one waits for you to sign in.
  attention(): McpAttention | undefined {
    const on = this.state.yours.filter((server) => !this.isOff(server));
    if (on.some((server) => server.status === 'failed')) return 'failed';
    if (on.some((server) => server.status === 'needs-sign-in')) return 'needs-sign-in';
    return undefined;
  }

  // Removes server from your servers: a connector goes to the removed ones, as Claude Code
  // blocks it, and anything else is gone. Undo is offered for it for a while.
  remove(server: McpServer) {
    this.stopOfferingUndo();
    this.change({
      yours: this.state.yours.filter((each) => each.name !== server.name),
      removed: RemovalWords.blocks(server) ? DemoServerList.sorted([...this.state.removed, server]) : this.state.removed,
      off: this.state.off.filter((name) => name !== server.name),
      undoable: server,
    });
    this.undoTimer = setTimeout(() => this.change({ undoable: undefined }), DemoServerList.UNDO_MS);
  }

  // Brings a removed connector (server) back among your servers, after which there's
  // nothing to undo for it.
  putBack(server: McpServer) {
    const undone = this.state.undoable?.name === server.name;
    if (undone) this.stopOfferingUndo();
    this.change({
      yours: DemoServerList.sorted([...this.state.yours, server]),
      removed: this.state.removed.filter((each) => each.name !== server.name),
      undoable: undone ? undefined : this.state.undoable,
    });
  }

  // Brings back the server just removed, wherever it went.
  readonly undo = () => {
    const server = this.state.undoable;
    if (!server) return;
    this.stopOfferingUndo();
    this.change({
      yours: DemoServerList.sorted([...this.state.yours, server]),
      removed: this.state.removed.filter((each) => each.name !== server.name),
      undoable: undefined,
    });
  };

  // Turns server off, or on again (on).
  turn(server: McpServer, on: boolean) {
    const others = this.state.off.filter((name) => name !== server.name);
    this.change({ off: on ? others : [...others, server.name] });
  }

  // Brings back every server the demo started with, as they were.
  readonly startOver = () => {
    this.stopOfferingUndo();
    this.change(DemoServerList.START);
  };

  private stopOfferingUndo() {
    clearTimeout(this.undoTimer);
    this.undoTimer = undefined;
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.state;

  private change(what: Partial<DemoState>) {
    this.state = { ...this.state, ...what };
    for (const listener of this.listeners) listener();
  }
}
