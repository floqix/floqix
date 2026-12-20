import { useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { Attachments } from '@/components/claude-input/attachments';
import type { CommandsSummary } from '@/components/claude-input/lib/interfaces/CommandsSummary';
import type { SubagentSummary } from '@/components/claude-input/lib/interfaces/SubagentSummary';
import type { ContextReading, PermissionMode, PermissionRequest, SavedPaste, SentFile } from '@/lib/bridge';
import { IdSource } from '@/lib/idSource';
import { SessionStore } from '@/lib/sessionStore';
import type { AttachedFile } from '@/lib/interfaces/AttachedFile';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { AddMenu } from './components/add-menu/AddMenu';
import { AgentsPill } from './components/AgentsPill';
import { CommandsPill } from './components/CommandsPill';
import { AttachedFiles } from './components/attached-files/AttachedFiles';
import { ContextMeter } from './components/context-meter/ContextMeter';
import { EditingQueuedMessage } from './components/EditingQueuedMessage';
import { ModelLabel } from './components/ModelLabel';
import { PermissionModePicker, startingPermissionMode } from './components/permission-mode-picker/PermissionModePicker';
import { PermissionPrompt } from './components/permission-prompt/PermissionPrompt';
import { QueuedMessages } from './components/queued-messages/QueuedMessages';
import { SteerMessage } from './components/queued-messages/steerMessage';
import { SendButton } from './components/SendButton';
import { UsageLimitSign } from './components/usage-limit-sign/UsageLimitSign';

// How soon after a send Ctrl/Cmd+Enter in the empty box steers the next queued message,
// in ms: any sooner, and it would steer the message just queued.
const STEER_NEXT_AFTER_SEND_MS = 1000;

// A file as a message carries it: without the box's own ID for it.
function payload(files: AttachedFile[]): SentFile[] {
  return files.map(({ name, size, path, preview }) => ({ name, size, path, preview }));
}

// The box you type a message into. Enter, or a click on the arrow button, hands the
// message, the permission mode picked beside the button and the files attached to it
// to onSend, and empties the box. The mode stays as picked for the next message, and can
// change while Claude works. A new box starts in the mode last picked in any chat, even
// in an earlier run (see PermissionModePicker).
//
// While Claude works (working), what you send is queued (see ClaudeInput), and the
// button says so. The queue (queue, the next first) shows over the box (QueuedMessages),
// where a message can be steered into Claude's turn, edited, deleted or dragged into
// another place, which the box reports through onEditQueued(id), onDeleteQueued(id) and
// onReorderQueue(ids).
//
// While Claude works and there's nothing in the box to send, the button stops Claude
// instead: pressing it calls onStop, and until Claude has stopped (stopping) the button
// spins and takes no more presses. Typing turns it back into the button that queues, so
// you can still say something else instead.
//
// Ctrl/Cmd+Enter, or a click on the button with Ctrl/Cmd held, steers what you've typed
// into the turn Claude is working on (the run with the ID runId; see SteerMessage.send)
// instead of queueing it: holding Ctrl/Cmd turns the button's arrow into a steer arrow.
// The box empties once the message is on its way; if it can't go, the message stays, for
// Enter to send. In the empty box, Ctrl/Cmd+Enter steers the next queued message (see
// QueuedMessages), but not from a held key, nor within a second of sending, which would
// steer the message just queued. Once a message steered from the box or the queue is on
// its way, it goes to onSteered(message), with when it went (at).
//
// To edit a queued message (editing, { id, text, files }), the box takes its text and
// files, with "Editing queued message" over them (EditingQueuedMessage), and keeps what
// you were writing aside until the edit ends. Enter, or the button, saves the edit
// through onSaveEdit(text, files); Escape, or "Cancel edit", calls onCancelEdit.
//
// The menu of the + also installs skills in the chat's session: the session's skills
// (skills, by folder) go to onSkillsChange as they change, the list of them is read for
// the folder the session works in (folder), and the list's Manage skills opens the
// Skills page (onOpenSkills; see AddMenu).
//
// Files attach from the menu of the + at the start of the row under the text (see
// AddMenu), by dropping them on the box, or by pasting them into it (see handlePaste),
// and show above the text until the message goes (see AttachedFiles). A message can be
// files alone. Only files on disk attach, each once: a picture pasted from the clipboard,
// such as a screenshot, is saved to disk first. While files are dragged over it, the
// box's white takes in 6% of the accent blue, mixed in oklch (drop-target), which leaves
// it a very faint warm white.
//
// Beside the + is how full the conversation's context window is (context, from
// Claude's last answer; see ContextMeter), then, once the conversation has started a
// subagent, the button that opens the chat's map of them, with how many are at work and
// their state (agents), through onOpenAgentMap (see AgentsPill), and once it has run a
// command in the background, the button that opens the popup of those, with how many run
// and their state (commands), through onOpenCommands (see CommandsPill), then the model
// Claude works with and its effort level (see ModelLabel), and then a warning once your
// account nears its usage limit (see UsageLimitSign).
//
// What you're writing, its files and the mode picked are kept for the chat of the tab
// numbered tabId as they change (see SessionStore.kept), so a box that starts over
// with its chat, as when a change to its code is hot-loaded under npm run dev, has them
// still. An edit of a queued message ends then, and leaves the message as it was.
//
// While the chat can't send (unavailable, saying why, such as while its session's host
// is offline), the box says why in place of its hint, and keeps what you write, but
// sends nothing: Enter does nothing, the button stays disabled, and nothing is steered.
//
// While Claude waits on you to allow or deny something in the run it's working on
// (permissions, the oldest first), the first takes the box's place (PermissionPrompt),
// under the queue. The box keeps what you were writing meanwhile, and comes back with it
// once they're all answered, with the cursor in it unless something else took the focus.
// Allowing one for the session can switch the box's permission mode, such as to Accept
// Edits for every edit, for the chat's later messages; unlike a pick, it isn't saved for
// the next chat.
interface TextBoxProps {
  tabId: number;
  folder: string | undefined;
  skills: string[];
  placeholder: string;
  unavailable?: string;
  working: boolean;
  stopping: boolean;
  runId: string | null;
  queue: QueuedMessage[];
  editing: QueuedMessage | null;
  permissions: PermissionRequest[];
  context: ContextReading | undefined;
  agents: SubagentSummary | undefined;
  onOpenAgentMap: () => void;
  commands: CommandsSummary | undefined;
  onOpenCommands: () => void;
  onSend: (text: string, permissionMode: PermissionMode, files: SentFile[]) => void;
  onStop: () => void;
  onSteered: (message: { id: string; text: string; files: SentFile[]; at: number }) => void;
  onEditQueued: (id: string) => void;
  onDeleteQueued: (id: string) => void;
  onReorderQueue: (ids: string[]) => void;
  onSaveEdit: (text: string, files: SentFile[]) => void;
  onCancelEdit: () => void;
  onSkillsChange: (skills: string[]) => void;
  onOpenSkills: () => void;
}

export function TextBox({
  tabId,
  folder,
  skills,
  placeholder,
  unavailable,
  working,
  stopping,
  runId,
  queue,
  editing,
  permissions,
  context,
  agents,
  onOpenAgentMap,
  commands,
  onOpenCommands,
  onSend,
  onStop,
  onSteered,
  onEditQueued,
  onDeleteQueued,
  onReorderQueue,
  onSaveEdit,
  onCancelEdit,
  onSkillsChange,
  onOpenSkills,
}: TextBoxProps) {
  // What the box had when its chat last kept it (see above), or undefined.
  // Where the box keeps what you write (see SessionStore).
  const sessionStore = SessionStore.useSessionStore();
  const [opening] = useState(() => sessionStore.kept(tabId, 'draft'));
  const [draft, setDraft] = useState(opening?.text ?? '');
  const [permissionMode, setPermissionMode] = useState(opening?.permissionMode ?? startingPermissionMode);
  // Each is { id, name, size, path, preview }: preview is an image's picture.
  const [files, setFiles] = useState(opening?.files ?? []);
  const [dragging, setDragging] = useState(false);
  // Whether Ctrl/Cmd is held down in the box, which makes the button steer.
  const [modifierHeld, setModifierHeld] = useState(false);
  // A steer on its way: the box waits for it before taking another.
  const [steering, setSteering] = useState(false);
  // The latest press of Ctrl/Cmd+Enter in the empty box that asked QueuedMessages to steer
  // the next queued message, 0 before the first: each gets a new id (steerNextIds), so
  // QueuedMessages can tell a press it hasn't acted on yet.
  const steerNextIds = IdSource.useIdSource();
  const [steerNextRequest, setSteerNextRequest] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastSentAt = useRef(0);
  // What you were writing when an edit began, put back when it ends; and the ID of the
  // queued message the box holds.
  const draftBeforeEdit = useRef<{ draft: string; files: AttachedFile[] } | null>(null);
  const shownEdit = useRef<string | null>(null);
  const text = draft.trim();
  const sendable = text !== '' || files.length > 0;
  const stops = working && !sendable && !editing;
  const steers = working && modifierHeld && !editing;
  const editingId = editing?.id ?? null;
  const asking = permissions.length > 0;
  // Whether Claude waited on you as of the last render, to tell when it stops.
  const wasAsking = useRef(asking);
  // What the button does, for screen readers.
  let buttonLabel = working ? 'Queue message' : 'Send message';
  if (stops) buttonLabel = stopping ? 'Stopping turn' : 'Stop turn';
  else if (editing) buttonLabel = 'Save edit';
  else if (steers) buttonLabel = 'Steer message';

  // An edit beginning or ending swaps what the box holds. Only a change of edit does:
  // the box runs this again each time its tab is shown, which must leave it as it is.
  useLayoutEffect(() => {
    if (editingId === shownEdit.current) return;
    if (editingId && editing) {
      draftBeforeEdit.current ??= { draft, files };
      setDraft(editing.text);
      // The files are the queued message's, so taking one off mustn't throw its picture away.
      setFiles(editing.files.map((file) => ({ ...file, id: crypto.randomUUID(), queued: true })));
    } else if (draftBeforeEdit.current) {
      setDraft(draftBeforeEdit.current.draft);
      setFiles(draftBeforeEdit.current.files);
      draftBeforeEdit.current = null;
    }
    shownEdit.current = editingId;
    textareaRef.current?.focus();
  }, [editingId]);

  // Once nothing waits on you, the box is back, and so is the cursor in it, unless the
  // focus went somewhere else meanwhile: the card it stood in for had it.
  useEffect(() => {
    const answered = wasAsking.current && !asking;
    wasAsking.current = asking;
    if (answered && (!document.activeElement || document.activeElement === document.body)) textareaRef.current?.focus();
  }, [asking]);

  // Keeps what you're writing (see above): during an edit, what you set aside for it,
  // as the queued message stays in the queue.
  useEffect(() => {
    const writing = draftBeforeEdit.current ? { text: draftBeforeEdit.current.draft, files: draftBeforeEdit.current.files } : { text: draft, files };
    sessionStore.keep(tabId, 'draft', { ...writing, permissionMode });
  }, [draft, files, permissionMode, editingId]);

  function send() {
    if (!sendable || unavailable !== undefined) return;
    onSend(text, permissionMode, payload(files));
    setDraft('');
    // The pictures go with the message, which shows them, so they're kept.
    setFiles([]);
    lastSentAt.current = Date.now();
    // A click leaves the focus on the button, which the empty box then
    // disables, so put the cursor back in the box for the next message.
    textareaRef.current?.focus();
  }

  async function steer() {
    if (!sendable || steering || runId === null || unavailable !== undefined) return;
    const steeredDraft = draft;
    const steeredFiles = files;
    setSteering(true);
    const result = await SteerMessage.send(runId, { id: crypto.randomUUID(), text, files: payload(files) }, onSteered);
    setSteering(false);
    textareaRef.current?.focus();
    if (result.error) return;
    // Anything typed while it went stays.
    setDraft((current) => (current === steeredDraft ? '' : current));
    setFiles((current) => (current === steeredFiles ? [] : current));
    lastSentAt.current = Date.now();
  }

  // A press leaves the focus on the button, which turns back into the disabled send
  // button once Claude has stopped, so put the cursor back in the box for the next
  // message.
  function handleStop() {
    onStop();
    textareaRef.current?.focus();
  }

  // An edit can't be emptied: deleting the message from the queue does that.
  function saveEdit() {
    if (!sendable) return;
    onSaveEdit(text, payload(files));
  }

  function submit() {
    if (editing) saveEdit();
    else if (steers) steer();
    else send();
  }

  // Adds files picked or dropped (File objects), leaving out any already attached and
  // any that aren't on disk, such as text dragged from a web page.
  function attach(picked: File[]) {
    const added: AttachedFile[] = [];
    for (const file of picked) {
      const path = window.files.pathOf(file);
      if (!path || [...files, ...added].some((attached) => attached.path === path)) continue;
      const preview = Attachments.isImageFile(file.name) ? URL.createObjectURL(file) : undefined;
      added.push({ id: crypto.randomUUID(), name: file.name, size: file.size, path, preview });
    }
    if (added.length > 0) setFiles([...files, ...added]);
    textareaRef.current?.focus();
  }

  // Pasting files attaches them, as the Claude Code extension for VS Code does, which the
  // user asked for: one copied in the system's file manager as if it were dropped, and a
  // picture from the clipboard, which isn't on disk, once it's saved there (see
  // window.files.savePasted), from where it goes as a dropped file does. A copy that
  // holds text as well, as from Excel or Word, pastes its text too, which the user
  // chose over the extension, where only the files go in. A paste without files pastes
  // its text as usual. A picture that lands after its message has gone stays in the box,
  // for the next.
  async function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const pasted = Array.from(event.clipboardData.files);
    if (pasted.length === 0) return;
    if (!event.clipboardData.getData('text/plain')) event.preventDefault();
    const pictures = pasted.filter((file) => !window.files.pathOf(file));
    if (pictures.length < pasted.length) attach(pasted);
    for (const picture of pictures) {
      let saved: SavedPaste;
      try {
        saved = await window.files.savePasted(picture);
      } catch (error) {
        saved = { error: error instanceof Error ? error.message : String(error) };
      }
      if (saved.error !== undefined) {
        console.error(`Couldn't attach the pasted ${picture.name}: ${saved.error}`);
        continue;
      }
      const file = { id: crypto.randomUUID(), name: saved.name, size: picture.size, path: saved.path, preview: URL.createObjectURL(picture) };
      setFiles((current) => [...current, file]);
    }
  }

  function remove(id: string) {
    const removed = files.find((file) => file.id === id);
    if (removed?.preview && !removed.queued) URL.revokeObjectURL(removed.preview);
    setFiles(files.filter((file) => file.id !== id));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    setModifierHeld(event.metaKey || event.ctrlKey);
    if (event.key === 'Escape' && editing) {
      event.preventDefault();
      onCancelEdit();
      return;
    }
    // Shift+Enter adds a line break, and an Enter that confirms an input-method
    // composition is left alone.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    const modifier = event.metaKey || event.ctrlKey;
    if (editing) saveEdit();
    else if (!modifier || !working) send();
    else if (sendable) steer();
    else if (unavailable === undefined && queue.length > 0 && !event.repeat && Date.now() - lastSentAt.current >= STEER_NEXT_AFTER_SEND_MS) {
      setSteerNextRequest(steerNextIds.newId());
    }
  }

  function handleKeyUp(event: KeyboardEvent<HTMLTextAreaElement>) {
    setModifierHeld(event.metaKey || event.ctrlKey);
  }

  // A press on the box around the text, such as beside the button, puts the
  // cursor in the text instead of taking it away. React also passes up presses
  // in the permission mode menu, which sits outside the box in the page; those
  // are left to the menu, or moving the cursor would close it before the click.
  // A press on the context meter leaves the focus there, to keep its details open.
  function handleMouseDown(event: MouseEvent<HTMLFormElement>) {
    const target = event.target;
    if (event.button !== 0 || !(target instanceof Element) || !event.currentTarget.contains(target)) return;
    if (target.closest('textarea, button, [data-context-meter]')) return;
    event.preventDefault();
    textareaRef.current?.focus();
  }

  // Only a drag that carries files can be dropped here; text dragged into the box
  // goes into it as usual.
  function handleDragOver(event: DragEvent<HTMLFormElement>) {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  // A folder in the drop is left out: only files attach.
  function handleDrop(event: DragEvent<HTMLFormElement>) {
    setDragging(false);
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    const dropped = Array.from(event.dataTransfer.items)
      .filter((item) => item.kind === 'file' && !item.webkitGetAsEntry()?.isDirectory)
      .map((item) => item.getAsFile())
      .filter((file) => file !== null);
    attach(dropped);
  }

  return (
    <>
      {queue.length > 0 && (
        <QueuedMessages
          messages={queue}
          editingId={editingId}
          runId={runId}
          steerNextRequest={steerNextRequest}
          onSteered={onSteered}
          onEdit={onEditQueued}
          onDelete={onDeleteQueued}
          onReorder={onReorderQueue}
        />
      )}
      {asking && runId && (
        <PermissionPrompt
          key={permissions[0].id}
          runId={runId}
          request={permissions[0]}
          more={permissions.length - 1}
          onModeChange={setPermissionMode}
        />
      )}
      {/* Hidden rather than left out while Claude waits on you, so it keeps its place in
          the page and all it holds. */}
      <form
        hidden={asking}
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        onMouseDown={handleMouseDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onBlur={() => setModifierHeld(false)}
        data-dragging={dragging || undefined}
        className="cursor-text rounded-2xl border bg-card data-dragging:bg-drop-target"
      >
        {editing && <EditingQueuedMessage onCancel={onCancelEdit} />}
        {files.length > 0 && <AttachedFiles files={files} onRemove={remove} />}
        {/* Body text with the text box's line height (see src/styles/typography.css).
            The text is in near-black (foreground) and the hint in grey (muted-foreground).
            It starts one line tall and grows with its text up to ten lines (10lh, with
            its 16px of padding above and below), then scrolls, as the message box of the
            Claude Code extension for VS Code does, which the user asked for. As there,
            room for the scrollbar is kept from the start (scrollbar-gutter), so the text
            doesn't rewrap when the scrollbar appears. The scrollbar is thin, in near-black
            at 26% (scrollbar), with no track. It sits 12px in from the box's top and side,
            clear of its rounded corner and in line with the send button, and the padding
            puts the text 28px in from the side and 20px from the top. */}
        <textarea
          ref={textareaRef}
          autoFocus
          aria-label="Prompt"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onPaste={handlePaste}
          placeholder={unavailable ?? placeholder}
          className="mx-3 mt-3 block max-h-[calc(10lh+16px)] w-[calc(100%-24px)] resize-none bg-transparent px-4 py-2 text-prompt text-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] placeholder:text-muted-foreground"
        />
        {/* The row under the text, 12px in from the box's corners: the message tools,
            the + and 2px on the context meter and the usage-limit sign, then the
            permission mode picker and, 6px on, the send button. The send button stays
            disabled while there's nothing to send, or while a steer is on its way; as
            Stop, while Claude is stopping. */}
        <div className="flex items-center gap-1.5 px-3 pb-3">
          <div role="group" aria-label="Message tools" className="flex min-w-0 flex-1 items-center gap-0.5">
            <AddMenu folder={folder} skills={skills} onAttach={attach} onSkillsChange={onSkillsChange} onOpenSkills={onOpenSkills} />
            <ContextMeter context={context} />
            <AgentsPill agents={agents} onOpen={onOpenAgentMap} />
            <CommandsPill commands={commands} onOpen={onOpenCommands} />
            <ModelLabel />
            <UsageLimitSign />
          </div>
          <PermissionModePicker mode={permissionMode} onChange={setPermissionMode} />
          <SendButton
            disabled={stops ? stopping : !sendable || steering || unavailable !== undefined}
            steer={steers}
            stop={stops}
            stopping={stopping}
            onStop={handleStop}
            label={buttonLabel}
          />
        </div>
      </form>
    </>
  );
}
