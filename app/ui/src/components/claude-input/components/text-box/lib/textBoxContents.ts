import { useEffect, useLayoutEffect, useRef } from 'react';
import type { SwitchedMode } from '@/components/claude-input/lib/interfaces/SwitchedMode';
import type { TakenBackMessage } from '@/components/claude-input/lib/interfaces/TakenBackMessage';
import { NextMessagePicks } from '@/components/claude-input/lib/next-message-picks/nextMessagePicks';
import { SwitchedPick } from '@/components/claude-input/lib/switchedPick';
import type { ModelPick, PickSwitch } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';
import type { AttachedFile } from '@/lib/interfaces/AttachedFile';
import type { Draft } from '@/lib/interfaces/Draft';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { SessionStore } from '@/services/session-store/sessionStore';
import { MessageFiles } from './messageFiles';

// What you're writing in the box (text) and the files attached to it.
type Writing = { text: string; files: AttachedFile[] };

// What's in the text box (see TextBox, and Draft for its form): what you're writing, the
// files attached to it, the permission mode picked, and the model and effort level picked
// (pick). A new box starts empty, in the mode and with the model last picked in any chat, and
// at the default effort level (see NextMessagePicks), as does the box of a chat kept before it
// could pick them. They're kept for the chat of its tab as they change (see
// SessionStore.kept), so a box that starts over with its chat, as when a change to its
// code is hot-reloaded under npm run dev, has them still.
//
// Until the chat has a message, the box goes by the default effort level as it changes, unless
// you've picked another in it, as that's the level a session starts at (see
// followDefaultEffort).
//
// To edit a queued message, the box takes the message's text and files, and keeps what
// you were writing aside until the edit ends, when it puts it back. Meanwhile, what's
// kept for the chat is what you set aside, as the queued message stays in the queue. An
// edit ends when the box starts over, and leaves the message as it was.
//
// A message you sent that you stop before it goes, as while it waits for the session's turn
// to run, comes back into the box, before what you've written since. And when allowing
// something for the session switches Claude to another permission mode, such as Accept Edits
// for every edit, the box takes that mode too, as it takes the model or effort level that
// one of claude's own commands, such as /effort max, switched the chat's claude to (see
// takeSwitch); unlike a mode or a model you pick, none of them is saved for the next chat.
//
// One TextBoxContents is made by useTextBoxContents for the text box that calls it.
export class TextBoxContents {
  // What's in the box, and what has the box drawn again when that changes.
  private now: Draft;
  private readonly changes = new ChangeNotifier();
  // What you were writing when an edit began, put back when it ends; and the ID of the
  // queued message the box holds.
  private draftBeforeEdit?: Writing;
  private shownEdit?: string;
  // The ID of the last message that came back into the box, left out before the first, and
  // that of the last mode it took.
  private takenBackId?: number;
  private switchedModeId?: string;
  // The default effort level as it was when the box last took it, left out while it's left to
  // Claude Code's settings.
  private defaultEffort?: string;

  // A box with what its chat kept (kept), or empty, with what a new chat starts with. What
  // came back into it before is in there already (takenBackId), and so is the mode it took
  // last (switchedModeId).
  constructor(kept?: Draft, takenBackId?: number, switchedModeId?: string) {
    this.now = { text: kept?.text ?? '', files: kept?.files ?? [], ...NextMessagePicks.of(kept) };
    this.takenBackId = takenBackId;
    this.switchedModeId = switchedModeId;
    this.defaultEffort = NextMessagePicks.defaultEffort();
  }

  // What's in the box of the chat of the tab with the ID tabId, made once for the text
  // box that calls it, which draws the box again each time it changes. started says whether
  // the chat has a message. onSwap is called once an edit beginning or ending, or a message
  // coming back, has swapped what the box holds. editing is the queued message you're
  // editing, if any, takenBack the last message that comes back into the box, if any, and
  // switchedMode the last mode for it to take, if any.
  static useTextBoxContents(
    tabId: number,
    started: boolean,
    onSwap: () => void,
    editing?: QueuedMessage,
    takenBack?: TakenBackMessage,
    switchedMode?: SwitchedMode,
  ): TextBoxContents {
    // Where the box keeps what's in it.
    const sessionStore = SessionStore.useSessionStore();
    const made = useRef<TextBoxContents>(null);
    made.current ??= new TextBoxContents(sessionStore.kept(tabId, 'draft'), takenBack?.id, switchedMode?.id);
    const contents = made.current;
    const now = ChangeNotifier.useValue(contents.changes, () => contents.now);
    const editingId = editing?.id;

    // An edit beginning or ending swaps what the box holds, and so does a message that comes
    // back. Only a change of either does: the box runs this again each time its tab is
    // shown, which must leave it as it is.
    useLayoutEffect(() => {
      const swapped = contents.swapFor(editing);
      const cameBack = contents.takeBack(takenBack);
      if (swapped || cameBack) onSwap();
    }, [editingId, takenBack?.id]);

    useLayoutEffect(() => {
      contents.takeMode(switchedMode);
    }, [switchedMode?.id]);

    // Each time the tab of a chat without a message is shown, as the default effort level may
    // have been set in another since.
    useLayoutEffect(() => {
      if (!started) contents.followDefaultEffort();
    }, [started]);

    // Keeps what's in the box (see above): during an edit, what you set aside for it.
    useEffect(() => {
      sessionStore.keep(tabId, 'draft', contents.kept());
    }, [now, editingId, takenBack?.id]);

    return contents;
  }

  // What you're writing.
  draft(): string {
    return this.now.text;
  }

  // The files attached to it, each { id, name, size, path, preview }: preview is an
  // image's thumbnail.
  files(): AttachedFile[] {
    return this.now.files;
  }

  // The permission mode picked for the next message.
  permissionMode(): string {
    return this.now.permissionMode;
  }

  // The model and effort level picked for the next message, each left out while left to
  // Claude Code's settings.
  pick(): ModelPick {
    return this.now.pick;
  }

  // Takes what you've written (text) as you write it.
  write(text: string) {
    if (text !== this.now.text) this.change({ ...this.now, text });
  }

  // Empties the box, as its message goes.
  clear() {
    this.change({ ...this.now, text: '', files: [] });
  }

  // Empties the box once what it held (text and files) has been steered into Claude's
  // turn, but keeps anything you wrote or attached while it went.
  clearUnlessChanged(text: string, files: AttachedFile[]) {
    const left = { text: this.now.text === text ? '' : this.now.text, files: this.now.files === files ? [] : this.now.files };
    if (left.text !== this.now.text || left.files !== this.now.files) this.change({ ...this.now, ...left });
  }

  // Attaches files (added) after those attached already.
  attach(added: AttachedFile[]) {
    if (added.length > 0) this.change({ ...this.now, files: [...this.now.files, ...added] });
  }

  // Takes the file with the ID id off the message, letting go of its thumbnail (see
  // MessageFiles.release).
  readonly remove = (id: string) => {
    const removed = this.now.files.find((file) => file.id === id);
    if (removed) MessageFiles.release(removed);
    this.change({ ...this.now, files: this.now.files.filter((file) => file.id !== id) });
  };

  // Sets the permission mode for the next message, as picked.
  readonly setPermissionMode = (mode: string) => {
    if (mode !== this.now.permissionMode) this.change({ ...this.now, permissionMode: mode });
  };

  // Sets the model for the next message, as picked, or left out to leave it to Claude Code's
  // settings.
  readonly setModel = (model?: string) => {
    if (model !== this.now.pick.model) this.change({ ...this.now, pick: { ...this.now.pick, model } });
  };

  // Sets the effort level for the next message, as picked, or left out to leave it to Claude
  // Code's settings.
  readonly setEffort = (effort?: string) => {
    if (effort !== this.now.pick.effort) this.change({ ...this.now, pick: { ...this.now.pick, effort } });
  };

  // Takes the default effort level as it's set now, in place of the one the box took before,
  // unless another is picked in the box: for a chat without a message yet.
  followDefaultEffort() {
    const before = this.defaultEffort;
    this.defaultEffort = NextMessagePicks.defaultEffort();
    if (this.now.pick.effort === before) this.setEffort(this.defaultEffort);
  }

  // Takes the model or effort level that one of claude's own commands in the chat, such as
  // /effort max, switched its claude to (switched), for the chat's later messages, as claude
  // keeps them for the session, unless you've picked another since you sent the command (see
  // SwitchedPick, and ClaudeModels.useChatModels).
  readonly takeSwitch = (switched: PickSwitch) => {
    this.change({ ...this.now, pick: SwitchedPick.of(this.now.pick, switched) });
  };

  // Swaps what the box holds as an edit begins or ends, when the queued message you're
  // editing (editing, if any) isn't the one it holds: the message's text and files in,
  // with what you were writing set aside, or once the edit ends, what you set aside back.
  // Says whether the edit changed.
  private swapFor(editing?: QueuedMessage): boolean {
    const editingId = editing?.id;
    if (editingId === this.shownEdit) return false;
    this.shownEdit = editingId;
    if (editing?.id) {
      this.draftBeforeEdit ??= { text: this.now.text, files: this.now.files };
      this.change({ ...this.now, text: editing.text, files: MessageFiles.forEditing(editing.files) });
    } else if (this.draftBeforeEdit) {
      const before = this.draftBeforeEdit;
      this.draftBeforeEdit = undefined;
      this.change({ ...this.now, ...before });
    }
    return true;
  }

  // Takes back a message you sent (message, if any), once: its text goes before
  // what you've written since, with a blank line between, and its files before those
  // attached, each file once. During an edit, they go with what you set aside for it. Says
  // whether a message came back.
  private takeBack(message?: TakenBackMessage): boolean {
    if (!message || message.id === this.takenBackId) return false;
    this.takenBackId = message.id;
    const since = this.draftBeforeEdit ?? this.now;
    const files = [...MessageFiles.attached(message.files), ...since.files];
    const writing: Writing = {
      text: [message.text, since.text].filter((text) => text.trim() !== '').join('\n\n'),
      files: files.filter((file, index) => files.findIndex((each) => each.path === file.path) === index),
    };
    if (this.draftBeforeEdit) this.draftBeforeEdit = writing;
    else this.change({ ...this.now, ...writing });
    return true;
  }

  // Takes the mode that allowing something for the session switched Claude to (switched, if
  // any), once.
  private takeMode(switched?: SwitchedMode) {
    if (!switched || switched.id === this.switchedModeId) return;
    this.switchedModeId = switched.id;
    this.setPermissionMode(switched.mode);
  }

  // What's in the box, as its chat keeps it: during an edit, what you set aside for it.
  private kept(): Draft {
    return { ...this.now, ...this.draftBeforeEdit };
  }

  private change(now: Draft) {
    this.now = now;
    this.changes.notify();
  }
}
