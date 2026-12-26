import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { SlashCommand } from '@/lib/bridge';

// The slash commands a chat's claude has, for the text box's menu (see SlashMenu): read
// the first time the box takes the focus, not as the chat opens, as each read starts a
// claude while the chat's own hasn't started (see SlashCommandLookup), and read again when
// the session's folder, host or skills change, and replaced whenever the chat's claude says
// they've changed. One SlashCommandList is made by useSlashCommandList for the text box
// that calls it.
export class SlashCommandList {
  // The commands, undefined until they're read.
  private now: SlashCommand[] | undefined;
  private readonly listeners = new Set<() => void>();
  // Whether the text box has asked for them yet (see load).
  private wanted = false;
  // The chat they're read for: its tab's ID, its session's folder and host's ID.
  private tabId = 0;
  private folder: string | undefined;
  private hostId: number | null = null;
  // The read under way, so the answer to one asked before a change is dropped.
  private reading: object | undefined;

  // The list for the text box that calls it, of the chat of the tab with the ID tabId,
  // whose session works in folder, on the host with the ID hostId, or null for the local
  // machine, with skills installed (skills), made once for it, which draws the text box
  // again each time the commands change.
  static useSlashCommandList(tabId: number, folder: string | undefined, hostId: number | null, skills: string[]): SlashCommandList {
    const made = useRef<SlashCommandList | null>(null);
    made.current ??= new SlashCommandList();
    const list = made.current;
    useSyncExternalStore(list.subscribe, list.current);
    const skillsKey = skills.join('\n');
    useEffect(() => list.readFor(tabId, folder, hostId), [tabId, folder, hostId, skillsKey]);
    useEffect(() => window.claude.onSlashCommands((changedTab, commands) => changedTab === tabId && list.change(commands)), [tabId]);
    return list;
  }

  // The commands, undefined until they're read.
  commands(): SlashCommand[] | undefined {
    return this.now;
  }

  // Reads the commands, the first time it's called, as the text box takes the focus.
  readonly load = () => {
    if (this.wanted) return;
    this.wanted = true;
    this.read();
  };

  // Reads the commands for the chat of the tab with the ID tabId, in folder, on the host
  // with the ID hostId, once the text box has asked for them.
  private readFor(tabId: number, folder: string | undefined, hostId: number | null) {
    this.tabId = tabId;
    this.folder = folder;
    this.hostId = hostId;
    if (this.wanted) this.read();
  }

  private read() {
    const reading = {};
    this.reading = reading;
    window.claude
      .slashCommands(this.tabId, this.folder, this.hostId)
      .then((commands) => {
        if (this.reading === reading) this.change(commands);
      })
      .catch((error: unknown) => {
        console.error("Couldn't read the slash commands:", error);
        if (this.reading === reading) this.change([]);
      });
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly current = () => this.now;

  private change(commands: SlashCommand[]) {
    this.reading = undefined;
    this.now = commands;
    for (const listener of this.listeners) listener();
  }
}
