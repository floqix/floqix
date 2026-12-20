import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AttachedFile } from '@/lib/interfaces/AttachedFile';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { SessionStore } from '@/lib/sessionStore';
import { startingPermissionMode } from '../components/permission-mode-picker/PermissionModePicker';
import { MessageFiles } from './messageFiles';

// What you're writing in the box (text) and the files attached to it.
type Writing = { text: string; files: AttachedFile[] };

// What's in the text box (see TextBox, and Draft for its form): what you're writing, the
// files attached to it, and the permission mode picked. A new box starts empty, in the
// mode last picked in any chat (see startingPermissionMode). They're kept for the chat of
// its tab as they change (see SessionStore.kept), so a box that starts over with its
// chat, as when a change to its code is hot-loaded under npm run dev, has them still.
//
// To edit a queued message, the box takes the message's text and files, and keeps what
// you were writing aside until the edit ends, when it puts it back. Meanwhile, what's
// kept for the chat is what you set aside, as the queued message stays in the queue. An
// edit ends when the box starts over, and leaves the message as it was.
//
// One TextBoxContents is made by useTextBoxContents for the text box that calls it.
export class TextBoxContents {
  // What you were writing when an edit began, put back when it ends; and the ID of the
  // queued message the box holds.
  private setAside: Writing | null = null;
  private shownEdit: string | null = null;

  // What's in the box of the chat of the tab numbered tabId, with their setters: draft,
  // the text you're writing; files; and permissionMode. editing is the queued message
  // you're editing, or null, and onEditChange is called once an edit beginning or ending
  // has swapped what the box holds.
  static useTextBoxContents(tabId: number, editing: QueuedMessage | null, onEditChange: () => void) {
    // Where the box keeps what you write, and what it had when its chat last kept it, or
    // undefined.
    const sessionStore = SessionStore.useSessionStore();
    const [opening] = useState(() => sessionStore.kept(tabId, 'draft'));
    const [draft, setDraft] = useState(opening?.text ?? '');
    const [permissionMode, setPermissionMode] = useState(opening?.permissionMode ?? startingPermissionMode);
    // Each is { id, name, size, path, preview }: preview is an image's picture.
    const [files, setFiles] = useState(opening?.files ?? []);
    const made = useRef<TextBoxContents | null>(null);
    const contents = (made.current ??= new TextBoxContents());
    const editingId = editing?.id ?? null;

    // An edit beginning or ending swaps what the box holds. Only a change of edit does:
    // the box runs this again each time its tab is shown, which must leave it as it is.
    useLayoutEffect(() => {
      if (!contents.isNewEdit(editingId)) return;
      const shown = contents.swap(editing, { text: draft, files });
      if (shown) {
        setDraft(shown.text);
        setFiles(shown.files);
      }
      onEditChange();
    }, [editingId]);

    // Keeps what's in the box (see above): during an edit, what you set aside for it.
    useEffect(() => {
      sessionStore.keep(tabId, 'draft', { ...contents.writing({ text: draft, files }), permissionMode });
    }, [draft, files, permissionMode, editingId]);

    return { draft, setDraft, files, setFiles, permissionMode, setPermissionMode };
  }

  // Whether the queued message you're editing, by its ID (editingId, null for none), is
  // another than the one the box holds, which it now holds.
  private isNewEdit(editingId: string | null): boolean {
    if (editingId === this.shownEdit) return false;
    this.shownEdit = editingId;
    return true;
  }

  // What the box shows as an edit begins or ends: the text and files of the queued
  // message you're editing (editing), with what you were writing (now) set aside, or
  // once it ends (editing null), what you set aside, given back. Undefined when there's
  // nothing set aside to give back.
  private swap(editing: QueuedMessage | null, now: Writing): Writing | undefined {
    if (editing?.id) {
      this.setAside ??= now;
      return { text: editing.text, files: MessageFiles.forEditing(editing.files) };
    }
    const setAside = this.setAside ?? undefined;
    this.setAside = null;
    return setAside;
  }

  // What you're writing, as the chat keeps it (now, what the box holds): during an edit,
  // what you set aside for it.
  private writing(now: Writing): Writing {
    return this.setAside ?? now;
  }
}
