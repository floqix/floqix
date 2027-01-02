import { useEffect, useId, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { Dictation } from '@/components/claude-input/lib/dictation/dictation';
import type { DictationPhaseChoices } from '@/components/claude-input/lib/dictation/dictation-phase/DictationPhaseChoices';
import type { CommandsSummary } from '@/components/claude-input/lib/interfaces/CommandsSummary';
import type { SubagentSummary } from '@/components/claude-input/lib/interfaces/SubagentSummary';
import type { SwitchedMode } from '@/components/claude-input/lib/interfaces/SwitchedMode';
import type { TakenBackMessage } from '@/components/claude-input/lib/interfaces/TakenBackMessage';
import { WaitingInput } from '@/components/claude-input/lib/waiting-input/waitingInput';
import type {
  ContextReading,
  Host,
  MessagePicks,
  ModelPick,
  PermissionRequest,
  SentFile,
  SlashCommand,
} from '@/lib/bridge';
import { FileDrop } from '@/components/common/lib/fileDrop';
import { IdSource } from '@/lib/idSource';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { AddMenu } from './components/add-menu/AddMenu';
import { AgentsPill } from './components/AgentsPill';
import { CommandsPill } from './components/CommandsPill';
import { AttachedFiles } from './components/attached-files/AttachedFiles';
import { ContextMeter } from './components/context-meter/ContextMeter';
import { DictationNote } from './components/dictation-note/DictationNote';
import { EditingQueuedMessage } from './components/EditingQueuedMessage';
import { EffortPicker } from './components/effort-picker/EffortPicker';
import { MicButton } from './components/MicButton';
import { ModelPicker } from './components/model-picker/ModelPicker';
import { ClaudeModels } from './services/claude-models/claudeModels';
import { PermissionModePicker } from './components/permission-mode-picker/PermissionModePicker';
import { PermissionPrompt } from './components/permission-prompt/PermissionPrompt';
import { QueuedMessages } from './components/queued-messages/QueuedMessages';
import { RunningTurn } from './lib/runningTurn';
import { RecordingBar } from './components/recording-bar/RecordingBar';
import { SendButton } from './components/SendButton';
import { SlashMenu } from './components/slash-menu/SlashMenu';
import { UsageLimitIndicator } from './components/usage-limit-indicator/UsageLimitIndicator';
import { ArgumentHint } from './lib/argumentHint';
import { FittedRow } from './lib/fittedRow';
import { LastSentMessage } from './lib/lastSentMessage';
import { MessageFiles } from './lib/messageFiles';
import { PermissionPromptFocus } from './lib/permissionPromptFocus';
import { SendKeys } from './lib/sendKeys';
import { SlashCommandList } from './lib/slashCommandList';
import { SlashMenuState } from './lib/slash-menu-state/slashMenuState';
import { TextBoxContents } from './lib/textBoxContents';
import { DictatedWords } from './lib/dictated-words/dictatedWords';

// What the empty box says while you dictate, by what the microphone is doing (see
// Dictation), or nothing when it says what it always does.
const DICTATION_HINTS: DictationPhaseChoices<string> = {
  off: '',
  starting: 'Turning the microphone on…',
  listening: 'Listening…',
  transcribing: 'Transcribing…',
  stuck: '',
};

// The box you type a message into. Enter, or a click on the arrow button, hands the
// message, the permission mode picked beside the button, the files attached to it, and
// the model and effort level picked after the context meter (see ModelPicker and
// EffortPicker) to onSend, and empties the box. The mode, the model and the effort level
// stay as picked for the next message, can change while Claude works, and go to
// onPicksChange(picks) as they do. A new box starts in the mode and with the model last picked
// in any chat, even in an earlier run, and at the default effort level (see NextMessagePicks),
// which it goes by as that changes until the chat has a message (started) or you've picked
// another (see TextBoxContents).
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
// It's the same while a message you sent waits for the session's turn to run (waiting; see
// ConcurrencyManager): what you send then is queued behind it, and Stop takes it back, which
// puts it in the box again (takenBack), before anything you've written since. While an
// answer of yours to what Claude asked waits, Claude is in the middle of its turn, so the
// button stops that.
//
// Ctrl/Cmd+Enter, or a click on the button with Ctrl/Cmd held, steers what you've typed
// into the turn Claude is working on (the run with the ID runId; see RunningTurn.steer)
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
// the folder the session works in (folder) and its project (projectId), and the list's
// Manage skills opens the project's page on its skills (onOpenProjectSkills), or in a session in
// no project, the Skills page (onOpenSkills; see AddMenu). In a session on a host (host), where
// Claude can't reach the local machine's skills, its Skills opens the project's page at once.
//
// Files attach from the menu of the + at the start of the row under the text (see
// AddMenu), by dropping them on the box, or by pasting them into it (see handlePaste),
// and show above the text until the message goes, where a click on an image opens it
// large, through onOpenImage(name, url) (see AttachedFiles). A message can be files
// alone. Only files on disk attach, each once: an image pasted from the clipboard, such
// as a screenshot, is saved to disk first. While files are dragged over it, the box's
// white takes in 6% of the accent blue, mixed in oklch (drop-target), which leaves it a
// very faint warm white.
//
// Beside the + is how full the conversation's context window is (context, from
// Claude's last answer; see ContextMeter), then, once the conversation has started a
// subagent, the button that opens the chat's map of them, with how many are at work and
// their state (agents), through onOpenAgentMap (see AgentsPill), and once it has run a
// command in the background, the button that opens the dialog that lists those, with how
// many run and their state (commands), through onOpenCommands (see CommandsPill), then
// the pickers of the model Claude works with and its effort level, as the chat's claude
// says it works with them, in the session's folder, on its host (host), or the local
// machine when it's left out (see ModelPicker, EffortPicker and ClaudeModels), which for a
// fork in a worktree of its own start as in the folder it was forked from (forkedFrom), and
// then a warning while Claude Code warns of one of your plan's limits, which opens
// Settings' Usage tab (onOpenUsage; see UsageLimitIndicator). When one of claude's own
// commands, such as /effort max, switches the chat's claude to another model or effort
// level, the box takes it for the chat's later messages (see TextBoxContents).
//
// The microphone beside the send button starts dictation (see MicButton), which the chat
// keeps: while you dictate, a bar with the waveform of your voice takes the row's place
// (see RecordingBar), the text can't change, and no edit of a queued message can begin or
// end, so what you say goes in the text you began in. The bar's ✓, or Enter, inserts
// everything you said, at the cursor or in place of the text you've selected (see
// DictatedWords), and sends nothing; its ✕, or Escape anywhere in the chat (see
// ClaudeInput), cancels it. What the microphone needs first, or what went wrong, shows
// over the text (see DictationNote).
//
// What you're writing, its files, the mode picked, and the model and effort level picked
// are kept for the chat of the tab with the ID tabId as they change (see
// TextBoxContents), so a box that starts over with its chat, as when a change to its code
// is hot-reloaded under npm run dev, has them still. An edit of a queued message ends
// then, and leaves the message as it was.
//
// While the chat can't send (unavailable, saying why, such as while its session's host
// is offline), the box says why in place of its placeholder, and keeps what you write,
// but sends nothing: Enter does nothing, the button stays disabled, and nothing is
// steered.
//
// While Claude waits on you to allow or deny something in the run it's working on
// (permissions, the oldest first), the first takes the box's place (PermissionPrompt),
// under the queue, and your answer goes to onAnswer(request, decision). While it's on its way
// (answering), it takes no other, and answerError says why the last one couldn't go. Its Open
// diff goes to onDiffToggle, which opens all of a change to a file in the chat's side panel,
// or closes it while it's in view there (diffOpen). The box keeps what you were writing
// meanwhile, and comes back with it once they're all answered, with the cursor in it unless
// something else took the focus. Allowing one for the session can switch the box's permission
// mode, such as to Accept Edits for every edit, for the chat's later messages (switchedMode;
// see TextBoxContents).
//
// While the conversation ends in the card that signs Claude in on the chat's host
// (signingIn; see SignInCard), the box stays as it is, and the cursor goes to it once the
// card has gone, unless something else took the focus, as it does once the session is no
// longer in its project's line (inLine), whose row in the conversation has buttons too (see
// WaitingRow), and once the chat's side panel no longer covers the box (covered; see
// ChatSidePanel), which turns the microphone off as it does.
interface TextBoxProps {
  tabId: number;
  projectId?: number;
  folder?: string;
  forkedFrom?: string;
  host?: Host;
  skills: string[];
  placeholder: string;
  unavailable?: string;
  started: boolean;
  working: boolean;
  waiting?: WaitingInput;
  inLine: boolean;
  stopping: boolean;
  runId?: string;
  queue: QueuedMessage[];
  editing?: QueuedMessage;
  takenBack?: TakenBackMessage;
  permissions: PermissionRequest[];
  answering: boolean;
  answerError?: string;
  diffOpen: boolean;
  switchedMode?: SwitchedMode;
  signingIn: boolean;
  covered: boolean;
  dictation: Dictation;
  context?: ContextReading;
  agents?: SubagentSummary;
  onOpenAgentMap: () => void;
  commands?: CommandsSummary;
  onOpenCommands: () => void;
  onOpenImage: (name: string, url: string) => void;
  onSend: (text: string, permissionMode: string, files: SentFile[], pick: ModelPick) => void;
  onPicksChange: (picks: MessagePicks) => void;
  onStop: () => void;
  onAnswer: (request: PermissionRequest, decision: string) => void;
  onDiffToggle: () => void;
  onSteered: (message: { id: string; text: string; files: SentFile[]; at: number }) => void;
  onEditQueued: (id: string) => void;
  onDeleteQueued: (id: string) => void;
  onReorderQueue: (ids: string[]) => void;
  onSaveEdit: (text: string, files: SentFile[]) => void;
  onCancelEdit: () => void;
  onSkillsChange: (skills: string[]) => void;
  onOpenProjectSkills?: () => void;
  onOpenSkills: () => void;
  onOpenUsage: () => void;
}

export function TextBox({
  tabId,
  projectId,
  folder,
  forkedFrom,
  host,
  skills,
  placeholder,
  unavailable,
  started,
  working,
  waiting,
  inLine,
  stopping,
  runId,
  queue,
  editing,
  takenBack,
  permissions,
  answering,
  answerError,
  diffOpen,
  switchedMode,
  signingIn,
  covered,
  dictation,
  context,
  agents,
  onOpenAgentMap,
  commands,
  onOpenCommands,
  onOpenImage,
  onSend,
  onPicksChange,
  onStop,
  onAnswer,
  onDiffToggle,
  onSteered,
  onEditQueued,
  onDeleteQueued,
  onReorderQueue,
  onSaveEdit,
  onCancelEdit,
  onSkillsChange,
  onOpenProjectSkills,
  onOpenSkills,
  onOpenUsage,
}: TextBoxProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // The row under the text, which leaves out what it hasn't room for (see FittedRow).
  const rowRef = useRef<HTMLDivElement>(null);
  FittedRow.useFittedRow(rowRef, textareaRef);
  const asking = permissions.length > 0;
  // Once nothing waits on you, the box is back, and so is the cursor in it, as it is once
  // the session is no longer in line, or nothing covers the box (see PermissionPromptFocus).
  // Apart, as an answer of yours can begin to wait its turn just as the card you gave it on
  // goes.
  PermissionPromptFocus.useReturnToBox(asking || signingIn, textareaRef);
  PermissionPromptFocus.useReturnToBox(inLine, textareaRef);
  PermissionPromptFocus.useReturnToBox(covered, textareaRef);
  // What's in the box, as its chat last kept it, the text and files of a queued message
  // while you edit it, and those of a message you take back (see TextBoxContents). Each
  // puts the cursor in the box as it comes, and so does an edit ending.
  const contents = TextBoxContents.useTextBoxContents(tabId, started, () => textareaRef.current?.focus(), editing, takenBack, switchedMode);
  const draft = contents.draft();
  const files = contents.files();
  const permissionMode = contents.permissionMode();
  const pick = contents.pick();
  useEffect(() => {
    onPicksChange({ permissionMode, pick });
  }, [permissionMode, pick]);
  const models = ClaudeModels.useChatModels(tabId, { folder, hostId: host?.id, forkedFrom }, unavailable === undefined, pick, contents.takeSwitch);
  const [dragging, setDragging] = useState(false);
  // Whether Ctrl/Cmd is held down in the box, which makes the button steer.
  const [modifierHeld, setModifierHeld] = useState(false);
  // A steer on its way: the box waits for it before taking another.
  const [steering, setSteering] = useState(false);
  // The latest press of Ctrl/Cmd+Enter in the empty box that asked QueuedMessages to steer
  // the next queued message, 0 before the first: each gets a new ID (steerNextIds), so
  // QueuedMessages can tell a press it hasn't acted on yet.
  const steerNextIds = IdSource.useIdSource();
  const [steerNextRequest, setSteerNextRequest] = useState(0);
  // Whether the box sent a message too lately for Ctrl/Cmd+Enter to steer the next one.
  const lastSentMessage = LastSentMessage.useLastSentMessage();
  const slashCommands = SlashCommandList.useSlashCommandList(tabId, skills, unavailable === undefined, folder, host?.id);
  const slashMenu = SlashMenuState.useSlashMenuState();
  const slashListId = useId();
  // What you dictate, which goes in the box once you finish.
  Dictation.useSpokenWords(dictation, !asking && !covered, (words) => {
    if (textareaRef.current) new DictatedWords(words).insertInto(textareaRef.current);
  });
  const dictating = dictation.isOn();
  const dictationNote = dictation.note();
  const text = draft.trim();
  const slashView = slashMenu.view(draft, slashCommands.commands());
  const slashMenuOpen = slashView.open && !dictating;
  const sendable = text !== '' || files.length > 0;
  // Whether what you send is queued, as Claude works, or something you sent already waits.
  const queues = working || waiting !== undefined;
  const stops = queues && !sendable && !editing;
  const steers = working && modifierHeld && !editing;
  const editingId = editing?.id;
  // What the button does, for screen readers.
  let buttonLabel = queues ? 'Queue message' : 'Send message';
  if (stops) buttonLabel = waiting ? waiting.stopLabel(stopping) : WaitingInput.turnStopLabel(stopping);
  else if (editing) buttonLabel = 'Save edit';
  else if (steers) buttonLabel = 'Steer message';

  // Sends what's in the box, or message in its place, as when Enter runs a slash command
  // picked in the menu (see complete).
  function send(message = text) {
    if ((message === '' && files.length === 0) || unavailable !== undefined) return;
    onSend(message, permissionMode, MessageFiles.asSent(files), pick);
    // The thumbnails go with the message, which shows them, so they're kept.
    contents.clear();
    lastSentMessage.record();
    // A click leaves the focus on the button, which the empty box then
    // disables, so put the cursor back in the box for the next message.
    textareaRef.current?.focus();
  }

  async function steer() {
    if (!sendable || steering || runId === undefined || unavailable !== undefined) return;
    const steeredDraft = draft;
    const steeredFiles = files;
    setSteering(true);
    const result = await RunningTurn.steer(runId, { id: crypto.randomUUID(), text, files: MessageFiles.asSent(files) }, onSteered);
    setSteering(false);
    textareaRef.current?.focus();
    if (result.error) return;
    // Anything typed while it went stays.
    contents.clearUnlessChanged(steeredDraft, steeredFiles);
    lastSentMessage.record();
  }

  // A press leaves the focus on the button, which turns back into the disabled send
  // button once Claude has stopped, so put the cursor back in the box for the next
  // message.
  function handleStop() {
    onStop();
    textareaRef.current?.focus();
  }

  // A chat that has a message keeps the effort level it started at.
  function handleDefaultEffortChange() {
    if (!started) contents.followDefaultEffort();
  }

  // Turned on with the mouse, the microphone leaves the cursor in the text, where Enter and
  // Escape work the bar; from the keyboard, the bar's ✓ takes the focus (see RecordingBar).
  function handleDictate(withMouse: boolean) {
    void dictation.start();
    if (withMouse) returnToText();
  }

  function returnToText() {
    textareaRef.current?.focus();
  }

  // An edit can't be emptied: deleting the message from the queue does that.
  function saveEdit() {
    if (!sendable) return;
    onSaveEdit(text, MessageFiles.asSent(files));
  }

  function submit() {
    if (editing) saveEdit();
    else if (steers) steer();
    else send();
  }

  // Adds files picked or dropped (File objects), leaving out any already attached and
  // any that aren't on disk (see MessageFiles.fromPicked).
  function attach(picked: File[]) {
    contents.attach(MessageFiles.fromPicked(picked, files));
    textareaRef.current?.focus();
  }

  // Pasting files attaches them, as the user asked: one copied in the system's file manager
  // as if it were dropped, and an image from the clipboard, which isn't on disk, once it's
  // saved there (see MessageFiles.saveImage), from where it goes as a dropped file does. A
  // copy that holds text as well, as from Excel or Word, pastes its text too, which the
  // user chose over pasting only the files. A paste without files pastes its text as usual.
  // An image that lands after its message has gone stays in the box, for the next.
  async function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const pasted = Array.from(event.clipboardData.files);
    if (pasted.length === 0) return;
    if (!event.clipboardData.getData('text/plain')) event.preventDefault();
    const images = MessageFiles.notOnDisk(pasted);
    if (images.length < pasted.length) attach(pasted);
    for (const image of images) {
      const file = await MessageFiles.saveImage(image);
      if (file) contents.attach([file]);
    }
  }

  // Puts the slash command picked in the menu (command) in place of what's typed of it,
  // with a space after it for what it takes, as Tab does, and as Enter does for one that
  // needs something after its name (see ArgumentHint) when nothing's there yet. For any
  // other, Enter (runs) sends the message with it, as Claude Code runs it, when it
  // starts the message and no queued message is being edited. It's typed into the box, so
  // Ctrl+Z takes it back.
  function complete(command: SlashCommand, runs: boolean) {
    const token = slashView.token;
    const box = textareaRef.current;
    if (!token || !box) return;
    const name = `/${command.name}`;
    const rest = draft.slice(token.end);
    const needsMore = ArgumentHint.needsMore(command.argumentHint) && rest.trim() === '';
    if (runs && token.first && !editing && !needsMore) {
      send(`${name}${rest}`.trim());
      return;
    }
    box.focus();
    box.setSelectionRange(token.start, token.end);
    document.execCommand('insertText', false, rest.startsWith(' ') ? name : `${name} `);
  }

  // The keys the slash menu takes while it's open (see SlashMenu): Up and Down pick a
  // command, Tab and Enter take the one picked (see complete), and Escape closes it, which
  // the chat then leaves alone (see ClaudeInput's handleKeyDown). With none picked, Enter
  // sends what you typed, and Ctrl+Enter or Cmd+Enter, which steers, is left to the box.
  // Whether it took the key.
  function handleSlashKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!slashMenuOpen || event.nativeEvent.isComposing) return false;
    const picked = slashView.picked?.command;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') slashMenu.move(slashView, event.key === 'ArrowDown' ? 1 : -1);
    else if (event.key === 'Escape') slashMenu.close(slashView);
    else if (event.key === 'Tab' && !event.shiftKey && picked) complete(picked, false);
    else if (SendKeys.isSend(event) && !SendKeys.holdsSteer(event) && picked) complete(picked, true);
    else return false;
    event.preventDefault();
    return true;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    setModifierHeld(SendKeys.holdsSteer(event));
    if (handleSlashKey(event)) return;
    // While you dictate, Escape is the bar's ✕, which the chat takes, from here as from
    // anywhere else in it.
    const cancelsEdit = event.key === 'Escape' && editing !== undefined && !dictating;
    if (!cancelsEdit && !SendKeys.isSend(event)) return;
    event.preventDefault();
    // Held down, a key does one thing only: otherwise, an Enter still held from the
    // microphone's button or the bar's ✓ would send what you said as soon as it's in the
    // box, and an Escape still held from the bar's ✕ would end the edit you dictated
    // into.
    if (event.repeat) return;
    if (cancelsEdit) onCancelEdit();
    // While you dictate, Enter is the bar's ✓, which sends nothing.
    else if (dictating) void dictation.finish();
    else if (editing) saveEdit();
    else if (!SendKeys.holdsSteer(event) || !working) send();
    else if (sendable) steer();
    else if (unavailable === undefined && queue.length > 0 && !lastSentMessage.isRecent()) {
      setSteerNextRequest(steerNextIds.newId());
    }
  }

  function handleKeyUp(event: KeyboardEvent<HTMLTextAreaElement>) {
    setModifierHeld(SendKeys.holdsSteer(event));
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

  // Only a drag that carries files can be dropped here (see FileDrop.hasFiles).
  function handleDragOver(event: DragEvent<HTMLFormElement>) {
    if (!FileDrop.hasFiles(event.dataTransfer)) return;
    event.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLFormElement>) {
    setDragging(false);
    if (!FileDrop.hasFiles(event.dataTransfer)) return;
    event.preventDefault();
    attach(FileDrop.files(event.dataTransfer));
  }

  return (
    <>
      {queue.length > 0 && (
        <QueuedMessages
          messages={queue}
          editingId={editingId}
          dictating={dictating}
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
          request={permissions[0]}
          more={permissions.length - 1}
          answering={answering}
          error={answerError}
          diffOpen={diffOpen}
          onDiffToggle={onDiffToggle}
          onAnswer={(decision) => onAnswer(permissions[0], decision)}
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
        {/* The menu sits on a line of no height at the box's top, there only while it's open, so
            the box itself isn't positioned, which would change how Chromium draws its text. */}
        {slashMenuOpen && (
          <SlashMenu
            view={slashView}
            listId={slashListId}
            onPoint={(name) => slashMenu.point(slashView, name)}
            onPick={(command) => complete(command, false)}
          />
        )}
        {dictationNote && <DictationNote note={dictationNote} onClose={dictation.closeNote} onReturnToText={returnToText} />}
        {editing && <EditingQueuedMessage disabled={dictating} onCancel={onCancelEdit} />}
        {files.length > 0 && <AttachedFiles files={files} onOpenImage={onOpenImage} onRemove={contents.remove} />}
        {/* Body text with the text box's line height (see src/styles/typography.css).
            The text is in near-black (foreground) and the placeholder in grey
            (muted-foreground). It starts one line tall and grows with its text up to ten
            lines (10lh, with its 16px of padding above and below), then scrolls, as the
            user asked. Room for the scrollbar is kept from the start (scrollbar-gutter),
            so the text doesn't rewrap when the scrollbar appears. The scrollbar is thin,
            in near-black at 26% (scrollbar), with no track. It sits 12px in from the
            box's top and side, clear of its rounded corner and in line with the send
            button, and the padding puts the text 28px in from the side and 20px from the
            top. */}
        <textarea
          ref={textareaRef}
          autoFocus
          aria-label="Prompt"
          value={draft}
          aria-autocomplete="list"
          aria-controls={slashMenuOpen && !slashView.loading ? slashListId : undefined}
          aria-activedescendant={slashMenuOpen && slashView.picked ? `${slashListId}-${slashView.picked.command.name}` : undefined}
          onChange={(event) => {
            contents.write(event.target.value);
            slashMenu.typed();
            slashMenu.follow(event.target);
          }}
          onSelect={(event) => slashMenu.follow(event.currentTarget)}
          onFocus={(event) => {
            slashCommands.load();
            slashMenu.follow(event.currentTarget);
          }}
          onBlur={slashMenu.leave}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onPaste={handlePaste}
          readOnly={dictating}
          placeholder={dictation.phase().pick(DICTATION_HINTS) || (unavailable ?? placeholder)}
          className="mx-3 mt-3 block max-h-[calc(10lh+16px)] w-[calc(100%-24px)] resize-none bg-transparent px-4 py-2 text-prompt text-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] placeholder:text-muted-foreground"
        />
        {/* The row under the text, 12px in from the box's corners: the message tools,
            the + and 2px on the context meter, the pills, the model and effort pickers and
            the usage-limit indicator, then, at its end, the permission mode picker, the
            microphone and the send button, 6px apart. As it runs out of room, it leaves
            out what can best go (see FittedRow), and when that isn't enough, its end wraps
            onto a line of its own, 4px under the tools. It's a container, so what's in it
            sits closer in a narrow one (see PickerButton). The send button stays disabled
            while there's nothing to send, or while a steer is on its way; as Stop, while
            Claude is stopping. While you dictate, it's hidden rather than left out, so its
            pickers keep all they hold, but the microphone goes, and the focus with it (see
            RecordingBar). */}
        {dictating && <RecordingBar dictation={dictation} onReturnToText={returnToText} />}
        <div ref={rowRef} hidden={dictating} className="@container flex flex-wrap items-center gap-x-1.5 gap-y-1 px-3 pb-3">
          <div role="group" aria-label="Message tools" className="flex min-w-0 flex-wrap items-center gap-x-0.5 gap-y-1">
            <AddMenu
              projectId={projectId}
              folder={folder}
              host={host}
              skills={skills}
              onAttach={attach}
              onSkillsChange={onSkillsChange}
              onOpenProjectSkills={onOpenProjectSkills}
              onOpenSkills={onOpenSkills}
            />
            <ContextMeter context={context} />
            <AgentsPill agents={agents} onOpen={onOpenAgentMap} />
            <CommandsPill commands={commands} onOpen={onOpenCommands} />
            <ModelPicker models={models} onChange={contents.setModel} />
            <EffortPicker models={models} onChange={contents.setEffort} onDefaultChange={handleDefaultEffortChange} />
            <UsageLimitIndicator onOpenUsage={onOpenUsage} />
          </div>
          <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-x-1.5 gap-y-1">
            <PermissionModePicker mode={permissionMode} onChange={contents.setPermissionMode} />
            {!dictating && <MicButton onDictate={handleDictate} />}
            <SendButton
              disabled={stops ? stopping : !sendable || steering || unavailable !== undefined}
              steer={steers}
              stop={stops}
              stopping={stopping}
              onStop={handleStop}
              label={buttonLabel}
            />
          </div>
        </div>
      </form>
    </>
  );
}
