import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { SwitchedMode } from '@/components/claude-input/lib/interfaces/SwitchedMode';
import type { TakenBackMessage } from '@/components/claude-input/lib/interfaces/TakenBackMessage';
import { NextMessagePicks } from '@/components/claude-input/lib/nextMessagePicks';
import type { ModelPick, PermissionMode } from '@/lib/bridge';
import type { AttachedFile } from '@/lib/interfaces/AttachedFile';
import type { Draft } from '@/lib/interfaces/Draft';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { SessionStore } from '@/services/session-store/sessionStore';
import { MessageFiles } from './messageFiles';

// What you're writing in the box (text) and the files attached to it.
type Writing = { text: string; files: AttachedFile[] };

// What's in the text box (see TextBox, and Draft for its form): what you're writing, the
// files attached to it, the permission mode picked, and the model and effort level picked
// (pick). A new box starts empty, in the mode, and with the model and effort level, last
// picked in any chat (see NextMessagePicks), as does the box of a chat kept before it
// could pick them. They're kept for the chat of its tab as they change (see
// SessionStore.kept), so a box that starts over with its chat, as when a change to its
// code is hot-reloaded under npm run dev, has them still.
//
// To edit a queued message, the box takes the message's text and files, and keeps what
// you were writing aside until the edit ends, when it puts it back. Meanwhile, what's
// kept for the chat is what you set aside, as the queued message stays in the queue. An
// edit ends when the box starts over, and leaves the message as it was.
//
// A message you sent that you stop before it goes, as while it waits for the session's turn
// to run, comes back into the box, before what you've written since. And when allowing
// something for the session switches Claude to another permission mode, such as Accept Edits
// for every edit, the box takes that mode too; unlike a pick, it isn't saved for the next
// chat.
//
// One TextBoxContents is made by useTextBoxContents for the text box that calls it.
export class TextBoxContents {
  // What's in the box, and what to tell when it changes.
  private now: Draft;
  private readonly listeners = new Set<() => void>();
  // What you were writing when an edit began, put back when it ends; and the ID of the
  // queued message the box holds.
  private draftBeforeEdit: Writing | null = null;
  private shownEdit: string | null = null;
  // The ID of the last message that came back into the box, or null before the first, and
  // that of the last mode it took.
  private takenBackId: number | null;
  private switchedModeId: string | null;

  // A box with what its chat kept (kept), or empty, in the mode, and with the model and
  // effort level, last picked. What came back into it before is in there already
  // (takenBackId), and so is the mode it took last (switchedModeId).
  constructor(kept: Draft | undefined, takenBackId: number | null, switchedModeId: string | null) {
    this.now = { text: kept?.text ?? '', files: kept?.files ?? [], ...NextMessagePicks.of(kept) };
    this.takenBackId = takenBackId;
    this.switchedModeId = switchedModeId;
  }

  // What's in the box of the chat of the tab with the ID tabId, made once for the text
  // box that calls it, which draws the box again each time it changes. editing is the
  // queued message you're editing, or null, takenBack the last message that comes back into
  // the box, or null, switchedMode the last mode for it to take, or null, and onSwap is
  // called once an edit beginning or ending, or a message coming back, has swapped what the
  // box holds.
  static useTextBoxContents(
    tabId: number,
    editing: QueuedMessage | null,
    takenBack: TakenBackMessage | null,
    switchedMode: SwitchedMode | null,
    onSwap: () => void,
  ): TextBoxContents {
    // Where the box keeps what's in it.
    const sessionStore = SessionStore.useSessionStore();
    const made = useRef<TextBoxContents | null>(null);
    made.current ??= new TextBoxContents(sessionStore.kept(tabId, 'draft'), takenBack?.id ?? null, switchedMode?.id ?? null);
    const contents = made.current;
    const now = useSyncExternalStore(contents.subscribe, contents.current);
    const editingId = editing?.id ?? null;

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
  permissionMode(): PermissionMode {
    return this.now.permissionMode;
  }

  // The model and effort level picked for the next message, each null while left to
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
  readonly setPermissionMode = (mode: PermissionMode) => {
    if (mode !== this.now.permissionMode) this.change({ ...this.now, permissionMode: mode });
  };

  // Sets the model for the next message, as picked, or null to leave it to Claude Code's
  // settings.
  readonly setModel = (model: string | null) => {
    if (model !== this.now.pick.model) this.change({ ...this.now, pick: { ...this.now.pick, model } });
  };

  // Sets the effort level for the next message, as picked.
  readonly setEffort = (effort: string) => {
    if (effort !== this.now.pick.effort) this.change({ ...this.now, pick: { ...this.now.pick, effort } });
  };

  // Swaps what the box holds as an edit begins or ends, when the queued message you're
  // editing (editing, or null for none) isn't the one it holds: the message's text and
  // files in, with what you were writing set aside, or once the edit ends, what you set
  // aside back. Says whether the edit changed.
  private swapFor(editing: QueuedMessage | null): boolean {
    const editingId = editing?.id ?? null;
    if (editingId === this.shownEdit) return false;
    this.shownEdit = editingId;
    if (editing?.id) {
      this.draftBeforeEdit ??= { text: this.now.text, files: this.now.files };
      this.change({ ...this.now, text: editing.text, files: MessageFiles.forEditing(editing.files) });
    } else if (this.draftBeforeEdit) {
      const before = this.draftBeforeEdit;
      this.draftBeforeEdit = null;
      this.change({ ...this.now, ...before });
    }
    return true;
  }

  // Takes back a message you sent (message, or null for none), once: its text goes before
  // what you've written since, with a blank line between, and its files before those
  // attached, each file once. During an edit, they go with what you set aside for it. Says
  // whether a message came back.
  private takeBack(message: TakenBackMessage | null): boolean {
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

  // Takes the mode that allowing something for the session switched Claude to (switched, or
  // null for none), once.
  private takeMode(switched: SwitchedMode | null) {
    if (!switched || switched.id === this.switchedModeId) return;
    this.switchedModeId = switched.id;
    this.setPermissionMode(switched.mode);
  }

  // What's in the box, as its chat keeps it: during an edit, what you set aside for it.
  private kept(): Draft {
    return { ...this.now, ...this.draftBeforeEdit };
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly current = () => this.now;

  private change(now: Draft) {
    this.now = now;
    for (const listener of this.listeners) listener();
  }
}
