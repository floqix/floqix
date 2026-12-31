import { useEffect, useRef } from 'react';
import type { SlashCommand } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';

// The slash commands a chat's claude has, for the text box's menu (see SlashMenu): read
// the first time the box takes the focus, not as the chat opens, as each read starts a
// claude while the chat's own hasn't started (see ClaudeSlashCommands), and read again when
// the session's folder, host or skills change, and replaced whenever the chat's claude says
// they've changed. When claude can't say, as while the session's host is offline, they're
// read again once the host is back, or the next time the box takes the focus. One
// SlashCommandList is made by useSlashCommandList for the text box that calls it.
export class SlashCommandList {
  // The commands as they were last read, undefined until they have been.
  private now?: SlashCommand[];
  private readonly changes = new ChangeNotifier();
  // Whether the text box has asked for them yet (see load).
  private wanted = false;
  // Whether claude couldn't say, the last time they were read.
  private failed = false;
  // The chat they're read for: its tab's ID, its session's folder and host's ID.
  private tabId = 0;
  private folder?: string;
  private hostId?: number;
  // The read under way, so the answer to one asked before a change is dropped.
  private reading?: object;

  // The list for the text box that calls it, of the chat of the tab with the ID tabId,
  // whose session works in folder, on the host with the ID hostId, or left out for the
  // local machine, with skills installed (skills), made once for it, which draws the text
  // box again each time the commands change. canSend says whether the chat can send, as it
  // can't while its session's host is offline.
  static useSlashCommandList(tabId: number, skills: string[], canSend: boolean, folder?: string, hostId?: number): SlashCommandList {
    const made = useRef<SlashCommandList>(null);
    made.current ??= new SlashCommandList();
    const list = made.current;
    ChangeNotifier.useChanges(list.changes);
    const skillsKey = skills.join('\n');
    useEffect(() => list.readFor(tabId, folder, hostId), [tabId, folder, hostId, skillsKey]);
    useEffect(() => {
      if (canSend && list.failed) list.read();
    }, [canSend]);
    useEffect(() => window.claude.onSlashCommands((changedTab, commands) => changedTab === tabId && list.change(commands)), [tabId]);
    return list;
  }

  // The commands, undefined until they're read, and none when claude couldn't say.
  commands() {
    return this.now ?? (this.failed ? [] : undefined);
  }

  // Reads the commands, as the text box takes the focus, unless they've been read, or are
  // being read.
  readonly load = () => {
    if (this.wanted && !this.failed) return;
    this.wanted = true;
    this.read();
  };

  // Reads the commands for the chat of the tab with the ID tabId, in folder, on the host
  // with the ID hostId, once the text box has asked for them.
  private readFor(tabId: number, folder?: string, hostId?: number) {
    this.tabId = tabId;
    this.folder = folder;
    this.hostId = hostId;
    if (this.wanted) this.read();
  }

  private read() {
    const reading = {};
    this.reading = reading;
    this.failed = false;
    this.changes.notify();
    window.claude
      .slashCommands(this.tabId, this.folder, this.hostId)
      .then(({ commands }) => {
        if (this.reading === reading) this.change(commands);
      })
      .catch((error: unknown) => {
        console.error("Couldn't read the slash commands:", error);
        if (this.reading === reading) this.change();
      });
  }

  // The chat has commands now, or the ones it had, if any, when claude couldn't say
  // (commands left out).
  private change(commands?: SlashCommand[]) {
    this.reading = undefined;
    this.failed = commands === undefined;
    this.now = commands ?? this.now;
    this.changes.notify();
  }
}
