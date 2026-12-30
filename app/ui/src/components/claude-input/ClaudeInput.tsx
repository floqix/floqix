import { Activity, Profiler, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { motion, MotionConfig } from 'motion/react';
import type { Transition } from 'motion/react';
import { AgentMap } from './components/agent-map/AgentMap';
import { MapText } from './lib/mapText';
import { ChatSidePanel } from './components/chat-side-panel/ChatSidePanel';
import { CommandCard } from './components/command-card/CommandCard';
import { CommandsDialog } from './components/commands-dialog/CommandsDialog';
import { HostOfflineBanner } from './components/HostOfflineBanner';
import { MessageList } from './components/message-list/MessageList';
import type { ForkResult } from '@/lib/interfaces/ForkResult';
import { StepText } from './components/step-text/StepText';
import { RollbackDialog } from './components/RollbackDialog';
import { TextBox } from './components/text-box/TextBox';
import { ProjectSettingsDialog } from '@/components/project-settings-dialog/ProjectSettingsDialog';
import type { SwitchedMode } from './lib/interfaces/SwitchedMode';
import type { TakenBackMessage } from './lib/interfaces/TakenBackMessage';
import type { OpenedCommandCard } from './lib/interfaces/OpenedCommandCard';
import type { ResentMessage } from './lib/interfaces/ResentMessage';
import { BackgroundCalls } from './lib/backgroundCalls';
import { BackgroundCommands, type BackgroundCommandCall } from './lib/backgroundCommands';
import { BridgeRequest } from './lib/bridgeRequest';
import { ChatArtifacts } from './lib/chatArtifacts';
import { Conversation } from './lib/conversation';
import { Dictation } from './lib/dictation/dictation';
import { ForkedChat } from './lib/forkedChat';
import { GivenAnswers } from './lib/givenAnswers';
import { JoinedMessages } from './lib/joinedMessages';
import { KeptLatestChange } from './lib/kept-latest-change/keptLatestChange';
import { KeptSidePanel } from './lib/kept-side-panel/keptSidePanel';
import { MessageQueue } from './lib/message-queue/messageQueue';
import { MessageToResend } from './lib/messageToResend';
import { NextMessagePicks } from './lib/next-message-picks/nextMessagePicks';
import { Rollback } from './lib/rollback/rollback';
import { RollbackConfirmation } from './lib/rollback-confirmation/rollbackConfirmation';
import { RunEvents } from './lib/run-events/runEvents';
import { SessionToResume } from './lib/sessionToResume';
import { WorkReport } from './lib/workReport';
import { SidePanelShortcut } from './lib/sidePanelShortcut';
import { SlashCommand } from './lib/slashCommand';
import { StepList } from './lib/stepList';
import { StopKeys } from './lib/stopKeys';
import { Subagents } from './lib/subagents';
import { RequestAnswers } from './lib/requestAnswers';
import { MessageRoles } from '@/lib/messageRoles';
import { AccountUsage } from '@/services/account-usage/accountUsage';
import { HostSignIns } from '@/services/hostSignIns';
import type {
  Answer,
  Chat,
  Host,
  MessagePicks,
  ModelPick,
  PermissionAnswer,
  PermissionRequest,
  Project,
  ProjectFolderSettings,
  QuestionsAnswer,
  ReportedArtifact,
  RunRunEvent,
  SavedChat,
  SendResult,
  SentFile,
  Step,
  ToolStep,
} from '@/lib/bridge';
import { HostStatuses } from '@/services/hostStatuses';
import { IdSource } from '@/lib/idSource';
import type { HeldAnswer } from '@/lib/interfaces/HeldAnswer';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import type { MessageToQueue } from '@/lib/interfaces/MessageToQueue';
import type { WrittenMessage } from '@/lib/interfaces/WrittenMessage';
import { KeysPressedOutside } from '@/lib/keysPressedOutside';
import { PagePerformance } from '@/services/page-performance/pagePerformance';
import { RestoredChats } from '@/lib/restoredChats';
import { SavedModelPick } from '@/lib/savedModelPick';
import { SessionStore } from '@/services/session-store/sessionStore';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import { ColumnArea } from '@/lib/columnArea';
import { AnswerWaits } from './lib/what-waits/answerWaits';
import { MessageWaits } from './lib/what-waits/messageWaits';

// How the text box glides from the middle of the chat to the bottom on the first send.
const SETTLE: Transition = { duration: 0.5, ease: [0.22, 1, 0.36, 1] }; // ease-out-quint

// One chat with Claude: the box you type a message into (TextBox) and, above it, the
// messages and Claude's replies so far (MessageList). Each ClaudeInput keeps its own
// messages, its own claude CLI session and whether it's waiting for a reply. They live
// here, above the Activity below, so a ClaudeInput that isn't active only hides: it keeps
// its conversation, and a reply still on its way when it was hidden lands in it.
// Deleting its tab stops Claude if it's still at work (see SessionStore.onChatDeleted in
// ClaudeInput.main.ts), but the chat going away doesn't, as a chat goes and comes back
// whenever it starts over (see below).
//
// While Claude works, you can stop it: the text box's Stop button, Escape or Ctrl+C stops
// what it's working on (see stop), and the conversation goes on from there with your next
// message.
//
// At the chat's right is a side panel, which lists what Claude made in the chat, and which
// the button in the chat's top right corner, or Ctrl+Shift+B anywhere in the chat, opens
// and closes (ChatSidePanel). Each chat's starts closed, and opens by itself as Claude
// reports a new commit, pull request or preview in it, or a preview again once it has
// changed it, even after you've closed it (see SidePanelState). In a window too narrow for
// both, it opens in the chat's place, and only when you open it.
//
// Where Claude Code would ask you before Claude acts, such as before it edits a file
// that an ask rule in the project's settings protects, Claude waits on you: what it
// waits on (permissions) takes the text box's place, for you to allow or deny (see
// PermissionPrompt). When that's a change to a file, all of it opens in the side panel, from
// the prompt (see toggleDiff), and stays there once you've answered, for you to read (see
// LatestChange). Questions Claude asks you are asked in the conversation instead,
// where Claude asked them (see QuestionStep), and the text box stays: what you send from
// it answers them in your own words. onPermission(request) says each as it comes, so the
// page can tell you when the window isn't focused, and onAskingChange(asking) says
// whether any waits, so the sidebar can show it meanwhile.
//
// A message you send while Claude works waits in a queue, and goes once Claude is done,
// the earliest first. The queue is kept here so that it goes on while the tab is hidden;
// the text box shows it (see QueuedMessages), and there you can steer a message into the
// run Claude is working on (runId), edit one in the text box, delete one, or drag them
// into another order. A message you're editing holds the queue until you save or cancel
// the edit. A message steered in, from the queue or straight from the text box, leaves
// the queue and shows in the conversation as one you sent. As the user asked, stopping
// Claude releases the messages waiting then: once Claude has stopped, they go at once,
// as one message, rather than one per answer (see releaseQueue). When Claude's answer
// is an error instead, as when it runs into a problem or its work is cut off, the queue
// waits until you've sent your next message, which goes first, and goes on once Claude
// has answered it (see nextGoes), so the session stays marked failed until you've
// picked it up again.
//
// As the user asked, a project can have a limit on its concurrent sessions, so before the
// chat has Claude work on anything, a message, one that waited in the queue, the task to
// pick up, or your answer to what Claude asked (answered), it asks whether the session may
// run (onRunOrWait(answered)). While it may not, it waits its turn (waiting, its position
// in the project's line; see ConcurrencyLimit). The conversation shows what you sent all
// the same, with a row under it that says where the session is in line (see WaitingRow),
// and the chat sends it once the session may run (waiting.mayRun), even while the tab is
// hidden. From the row, you can start it now, or change the limit in the project's settings
// (project, saved through onSaveProjectSettings), and Stop, Escape or Ctrl+C takes back what
// waits (see stopWaiting). onLeaveLine() says that nothing waits any more, and
// onStoppedWaiting() that what you took back was the task to pick up. What waits is saved
// with the conversation, and waits on when the app reopens, but for an answer, as Claude no
// longer waits on it then.
//
// In a session that works on a task, the chat asks Claude to pick the task up while it's
// at To do, as the user asked, with a message it sends by itself (taskPrompt, undefined
// while there's none to send; see Sessions.taskPromptOf), and the task's images with it
// (taskImages): once Claude isn't working and no queued message goes first, whether you've
// opened the chat or not. onTaskPromptSent() says it has gone.
//
// onMessage(text) says what you said to Claude as you send it, or as it goes again (see
// sendAgain), but not a slash command, so the sidebar can name the session after it, and
// put the task the session works on in progress. onRename(title) says the name a /rename
// gave the session, once claude reports it. onWorkingChange(working, at) says when Claude
// starts working on a message you sent (true, when you sent it) and when it's done, as
// onDone below has it (false, when its answer came), so the sidebar can show it: an
// answer with a queued message to go next leaves Claude at work, and so, as the user
// asked, do commands and subagents that work on in the background of an answer, until
// they've ended and Claude has answered what came of them. An answer that's an error
// doesn't, whatever works on, as the user asked too, so the sidebar shows the error at
// once. onBackgroundWorkChange(hasBackgroundWork) says whether something works on in the
// background of Claude's latest answer, an error or not, so the app can warn you before it
// stops it. onFailedChange(failed) says whether Claude's latest answer was an error, or a
// note that none came, as the chat opens and whenever that changes; the next message you
// send clears it. onDone(failed) says when Claude is done and waits for you: its answer
// came, or what went wrong (failed), no queued message goes next, and nothing works on in
// the background of an answer that isn't an error.
//
// The chat is the one of the tab with the ID tabId. It starts from the conversation saved
// when the app last closed (restored: { messages, sessionId, context, skills,
// artifacts }; see Chat), when there is one, and the next message continues its claude
// session. onConversationChange (conversation) hands over the conversation in that form
// each time it changes, so it can be saved, from its first message, or from the first
// skill installed in its session before that, with whether the session is at work and
// the queued messages. As the user asked, a session cut off for a reason you didn't mean
// says so and is marked failed: a conversation the app was closed on while the session
// was at work reopens with a note that says so, and with the messages that waited in its
// queue waiting still (see RestoredChats.opened), and one whose claude ended by itself on
// work in the background gets an answer that says so (see TabClaude.cutOff).
//
// Skills are installed in the session from the text box's + menu (see AddMenu), whose
// Manage skills opens the Skills page (onOpenSkills). The chat keeps which skills are
// installed, with the conversation, and Claude gets them as it's saved with them (see
// TabClaudeManager.installSkills). The usage-limit indicator under the text box opens Settings'
// Usage tab (onOpenUsage; see UsageLimitIndicator).
//
// What Claude made in the chat and reported, its artifacts, such as the commits it made
// and the pull requests it opened (see ChatArtifacts in lib/chatArtifacts.ts), the chat
// keeps with the conversation too, and its side panel shows, opening by itself as a new
// one arrives, unless you're reading a change there that waits for your answer (see takeReport
// and ChatSidePanel).
//
// React's Profilers time the conversation and the text box apart, for the Performance
// page to show which renders as you type (see recordRender).
//
// A chat can start over while the app runs, as when the page reloads or a change to its
// code is hot-reloaded under npm run dev (see scripts/dev.ts): it then takes up its
// conversation as it was last saved (see SessionStore.keptChat), and its queue and
// what's in its text box as they were (see SessionStore.kept), and picks up what
// Claude is doing from the main process (see the run events below), so nothing is
// lost on the way.
//
// A chat in a project works in the project's folder (cwd): claude starts there, as if
// it had been started from that folder. Without one, it starts where the app did.
//
// A chat in a project on a host runs there (host): its claude runs on the host, in the
// project's folder there (see TabClaude in lib/tab-claude-manager/tab-claude/tabClaude.main.ts). While the
// app can't reach the host (see HostStatuses), a banner across the top of the chat says
// so, with Retry (HostOfflineBanner), and the text box keeps what you write but won't
// send it, saying when you can. A rollback there leaves the files as they are, as the app
// can't put back files on a host yet (see askRollback). When Claude isn't signed in there,
// a card in place of its answer signs it in (see SignInCard), and once it has, what you
// sent goes again (see sendAgain).
//
// The conversation can be forked at a reply of Claude's (see fork below):
// onFork(conversation, picks) hands over a new conversation, with the messages up to that
// reply, and what its text box starts with picked (see NextMessagePicks.ofFork), for the page
// to open in a tab of its own, and resolves with what kept it from opening, if anything
// ({ error }). A chat that starts from one has no claude session of
// its own until you send it a message: its first starts one from this chat's, as it was
// at that reply (forkFrom), which it goes on in from then on, while this chat carries on
// as it was. When this chat's folder is in a git repository, the fork works in a git
// worktree of its own (cwd), and its first message tells its Claude the folders its
// conversation worked in before it was forked (formerFolders), whose files are the other
// sessions' (see ForkNote in lib/message-sending/forkNote.main.ts). Otherwise it
// works in this chat's folder too.
//
// While Claude isn't working, the conversation can be rolled back to before one of its
// turns (see rollBack below): once you confirm (see RollbackDialog), the files Claude
// changed since are restored, the chat drops the turn and all after it, and its next
// message goes on from claude's session as it was at the answer before it, in a session
// of its own, as a fork's first message does (forkFrom).
interface ClaudeInputProps {
  tabId: number;
  active?: boolean;
  cwd?: string;
  project?: Project;
  host?: Host;
  formerFolders?: string[];
  restored?: SavedChat;
  waiting?: PositionInLine;
  onRunOrWait?: (answered: boolean) => boolean;
  onLeaveLine?: () => void;
  onStoppedWaiting?: () => void;
  onSaveProjectSettings?: (settings: ProjectFolderSettings) => void;
  taskPrompt?: string;
  taskImages?: SentFile[];
  onTaskPromptSent?: () => void;
  onMessage?: (text: string) => void;
  onRename?: (title: string) => void;
  onWorkingChange?: (working: boolean, at: number) => void;
  onBackgroundWorkChange?: (hasBackgroundWork: boolean) => void;
  onFailedChange?: (failed: boolean) => void;
  onDone?: (failed: boolean) => void;
  onPermission?: (request: PermissionRequest) => void;
  onAskingChange?: (asking: boolean) => void;
  onConversationChange?: (conversation: Chat) => void;
  onFork?: (conversation: Chat, picks: MessagePicks) => Promise<ForkResult>;
  onOpenSkills?: () => void;
  onOpenUsage?: () => void;
}

export function ClaudeInput({
  tabId,
  active = true,
  cwd,
  project,
  host,
  formerFolders,
  restored,
  waiting,
  onRunOrWait,
  onLeaveLine,
  onStoppedWaiting,
  onSaveProjectSettings,
  taskPrompt,
  taskImages,
  onTaskPromptSent,
  onMessage,
  onRename,
  onWorkingChange,
  onBackgroundWorkChange,
  onFailedChange,
  onDone,
  onPermission,
  onAskingChange,
  onConversationChange,
  onFork,
  onOpenSkills,
  onOpenUsage,
}: ClaudeInputProps) {
  // Where the chat keeps its conversation and its queue (see SessionStore).
  const sessionStore = SessionStore.useSessionStore();
  // The conversation the chat starts from (see above).
  const [opening] = useState(() => sessionStore.keptChat(tabId) ?? restored);
  // When the chat opened (a Date.now() time): what you sent before then is drawn in place.
  const [openedAt] = useState(() => Date.now());
  // Whether the app can reach the host the chat's session runs on, if it runs on one.
  const hostStatuses = HostStatuses.useHostStatuses();
  const hostStatus = host ? hostStatuses.statusOf(host.id) : 'connected';
  // Why the text box won't send, while the chat's session is on a host the app can't
  // reach (see above).
  const hostUnavailable = host && hostStatus !== 'connected' ? `You can send once ${host.name} connects` : undefined;
  // What times the conversation and the text box for the Performance page (see above).
  const { recordRender } = PagePerformance.usePagePerformance();
  // Where how much of your plan is used goes, as each answer reports it (see AccountUsage).
  const accountUsage = AccountUsage.useAccountUsage();
  const [messages, setMessages] = useState(() =>
    BackgroundCommands.withStopped(Subagents.withBackgroundStopped(RestoredChats.messagesOf(opening))),
  );
  // When Claude started on what it's working on (a Date.now() time), or undefined while it
  // isn't working.
  const [workingSince, setWorkingSince] = useState<number>();
  // Whether the tab's claude has work under way, as the main process says (see 'busy' in
  // RunEvent): a turn, or a command or subagent that works on in the background of an
  // answer.
  const [claudeBusy, setClaudeBusy] = useState(false);
  // Whether you've stopped what Claude is working on, and its answer hasn't come yet (see
  // stop).
  const [stopping, setStopping] = useState(false);
  // How full the conversation's context window was after Claude's last answer, as each
  // run reports it ({ used, window } in tokens; see ContextMeter.main.ts), for the text
  // box to show.
  const [context, setContext] = useState(opening?.context);
  // The skills installed in the session from the + menu, by their folders, in the order
  // they were installed (see above).
  const [skills, setSkills] = useState(opening?.skills ?? []);
  // What Claude made in the chat and reported, its artifacts, the first report first (see
  // above).
  const [artifacts, setArtifacts] = useState(opening?.artifacts ?? []);
  // Whether the chat has had skills installed, so it's saved from then on, even with no
  // messages yet, as when the last one is uninstalled.
  const hadSkills = useRef(skills.length > 0);
  // The messages waiting their turn, and which of them you're editing in the text box (see
  // MessageQueue). Once Claude has nothing else to do and the session has to wait its turn to
  // run, the first is the one that waits. A chat that starts over has them still, and so does
  // one the app reopens on, which saved them with its conversation.
  const [queue, setQueue] = useState(() => new MessageQueue(sessionStore.kept(tabId, 'queue') ?? opening?.queue));
  const queueMessages = queue.messages();
  // The row the chat and its side panel are in, what the side panel shows there, which the chat
  // keeps too, and whether it covers the chat, as it does while it's open in a row too narrow
  // for both.
  const rowRef = useRef<HTMLDivElement>(null);
  const sidePanel = KeptSidePanel.useKeptSidePanel(tabId, SidePanelRoom.useTooNarrow(rowRef));
  const sidePanelCovers = sidePanel.now.covers();
  // What you're dictating into the text box, which the chat keeps for its Escape (see
  // handleKeyDown).
  const dictation = Dictation.useDictation();
  // The ID of the claude run working now (see ClaudeInput.main.ts), which messages can
  // be steered into (see QueuedMessages), if any.
  const [runId, setRunId] = useState<string>();
  // The steps Claude has taken on what it's answering now, as claude sends them, for the
  // conversation to show while it works, but for questions whose answer is held, which it
  // shows as answered (see GivenAnswers.inSteps). Each answer keeps its own.
  const [steps, setSteps] = useState<Step[]>([]);
  // The subagents and commands of earlier answers still at work in the background, by
  // their calls' IDs, each as claude last said of it (see updateBackgroundCall), and the
  // conversation as the chat shows it, with each of them as it is now.
  const [background, setBackground] = useState<ReadonlyMap<string, ToolStep>>(() => new Map());
  const conversation = useMemo(() => Subagents.withLatestCalls(messages, background), [messages, background]);
  // What Claude waits on you to allow or deny in the run working now, the oldest first,
  // as the main process tells it (see PermissionRequest in src/lib/bridge.ts), and the
  // IDs of those said through onPermission already.
  const [permissions, setPermissions] = useState<PermissionRequest[]>([]);
  const toldPermissions = useRef(new Set<string>());
  // Your answers to those, until claude has them: on their way, or held until it's the
  // session's turn to run (see giveAnswer). A chat that starts over has the held ones still.
  const [givenAnswers, setGivenAnswers] = useState(() => new GivenAnswers(sessionStore.kept(tabId, 'heldAnswers')));
  // What you sent last, while it's to go again now that Claude is signed in on the chat's
  // host (see sendAgain and ResentMessage).
  const [resend, setResend] = useState<ResentMessage>();
  // What stopping the session before it went gives back to the text box, the last time you
  // did, or null (see giveBack).
  const takenBackIds = IdSource.useIdSource();
  const [takenBack, setTakenBack] = useState<TakenBackMessage>();
  // The permission mode that allowing something for the session switched Claude to, the last
  // time it did, for the text box to take, or null (see answerPermission).
  const [switchedMode, setSwitchedMode] = useState<SwitchedMode>();
  // Whether the project's settings are open, to change its limit on concurrent sessions
  // (see WaitingRow).
  const [limitOpen, setLimitOpen] = useState(false);
  // Whether the chat has taken up what the main process has of its runs (see the run
  // events below). Until then it can't know whether Claude is working, so a message you
  // send waits in the queue.
  const [caughtUp, setCaughtUp] = useState(false);
  // The change to a file that Claude last asked you to allow, which the side panel's Changes tab
  // shows, and the box its diff is in there.
  const latestChange = KeptLatestChange.useKeptLatestChange(tabId, permissions, givenAnswers, caughtUp);
  const diffRef = useRef<HTMLDivElement>(null);
  // Which of the claude CLI's sessions the next prompt goes on in: the one it named for
  // this conversation, so that each prompt continues it, or in a chat forked from
  // another's, or rolled back, that has none of its own yet, where its next message starts
  // one from (see above).
  const claudeSession = SessionToResume.useSessionToResume(opening);
  // How the last message you sent since the chat opened went, in which permission mode and
  // with which model and effort level, for it to go again as it did (see sendAgain).
  const sentWith = useRef<MessagePicks>(null);
  // The rollback you've asked for, while its confirmation is open (see rollBack).
  const rollback = RollbackConfirmation.useRollbackConfirmation();
  // The run working now, what Claude waits on you for in it, the messages and the
  // artifacts, as of the last change, for the run events.
  const runIdNow = useRef<string>(null);
  const permissionsNow = useRef(permissions);
  const messagesNow = useRef(messages);
  useLayoutEffect(() => {
    messagesNow.current = messages;
  }, [messages]);
  const artifactsNow = useRef(artifacts);
  useLayoutEffect(() => {
    artifactsNow.current = artifacts;
  }, [artifacts]);
  // False once the chat has gone, so a run it started no longer reports to the page. Its
  // session leaves the line then, as with a chat that crashed: nothing here would send what
  // waits, and those behind it would wait for good.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      onLeaveLine?.();
    };
  }, []);
  const working = workingSince !== undefined;
  const failed = messages.at(-1)?.role === 'error';
  const messageToResend = useMemo(() => MessageToResend.in(messages), [messages]);
  // What waits for the session's turn to run, if anything does (see onRunOrWait above):
  // your message, the first in the queue once Claude has nothing else to do; what you sent
  // before, to go again (resend); the message that asks Claude to pick up the session's
  // task (taskWaits), which goes before any you send meanwhile; or your answers to what
  // Claude waits on you for (waitingAnswers), in the middle of its turn.
  const heldMessage = working ? undefined : queue.inLine();
  const taskWaits = !working && !heldMessage && !resend && taskPrompt !== undefined && waiting?.answered === false;
  const messageWaits = heldMessage !== undefined || resend !== undefined || taskWaits;
  const waitingAnswers = useMemo(() => givenAnswers.waiting(permissions), [givenAnswers, permissions]);
  const waits = waitingAnswers.length > 0 ? new AnswerWaits() : messageWaits ? new MessageWaits() : undefined;
  // The conversation as the chat shows it: with the message that waits at its end, as if it
  // had gone.
  const waitingSince = waiting?.since;
  const shown = useMemo(() => {
    if (resend) return MessageToResend.in(conversation)?.sentAgain(resend.id, resend.account) ?? conversation;
    if (heldMessage) {
      const { text, files, sentAt = openedAt } = heldMessage;
      return Conversation.withWaiting(conversation, { text, files, at: sentAt }, openedAt);
    }
    if (taskWaits && taskPrompt !== undefined) {
      return Conversation.withWaiting(conversation, { text: taskPrompt, files: taskImages, at: waitingSince ?? openedAt }, openedAt);
    }
    return conversation;
  }, [conversation, resend, heldMessage, taskWaits, taskPrompt, taskImages, waitingSince]);
  const queued = useMemo(() => (heldMessage ? queueMessages.slice(1) : queueMessages), [queueMessages, heldMessage]);
  const started = shown.length > 0;
  // The chat's host, while the conversation ends with Claude not being signed in there, for
  // a card to sign it in, and send what it couldn't start on, if there's any (see
  // sendAgain).
  const last = shown.at(-1);
  const signInHost = last && MessageRoles.isError(last) && last.signIn ? host : undefined;
  // Whether the next queued message goes as soon as Claude isn't working and the session
  // may run: not after an answer that was an error, as the user asked, until you've sent your
  // next message, which goes first, so the session stays marked failed until you pick it up
  // again (see MessageQueue.nextGoes).
  const nextGoes = queue.nextGoes(failed) && !taskWaits;
  // Whether Claude is asked to pick up the session's task as soon as it isn't working, when
  // no queued message goes first (see taskPrompt above): only while the app reaches the
  // session's host, but even when Claude's latest answer was an error, as you've set the
  // task to To do for Claude to go on with it.
  const taskGoes = taskPrompt !== undefined && !hostUnavailable;
  const asking = givenAnswers.unanswered(permissions).length > 0;
  // What Claude waits on you for, apart: the questions it asks you, which the
  // conversation asks where Claude asked them (see QuestionStep), and the rest, to allow
  // or deny, which take the text box's place (see PermissionPrompt). Those whose answer is
  // held are over, as you see it.
  const toAsk = useMemo(() => givenAnswers.toAsk(permissions), [givenAnswers, permissions]);
  const questionRequests = useMemo(() => toAsk.filter((request) => request.questions), [toAsk]);
  const permissionRequests = useMemo(() => toAsk.filter((request) => !request.questions), [toAsk]);
  const [askedFirst] = permissionRequests;
  // The subagents the conversation has started, for the pill under the text box and the
  // map of them it opens (see AgentMap), and what the map says of the conversation: its
  // first message, as its title, whether Claude works on it, and its context.
  const subagents = useMemo(() => Subagents.ofChat(conversation, working ? steps : undefined), [conversation, steps, working]);
  const agents = useMemo(() => Subagents.summary(subagents), [subagents]);
  const [mapOpen, setMapOpen] = useState(false);
  const firstMessage = shown.find(MessageRoles.isUser)?.text.trim();
  const mapSession = { title: firstMessage || 'This session', working, context };
  // The commands the conversation has run in the background, for the pill after the
  // agents pill and the dialog it opens, which lists them (see CommandsDialog), and the
  // command whose card its line in the conversation has opened (see CommandCard), which
  // stays while the card closes, so it fades out whole, and whether it's open.
  const commands = useMemo(() => BackgroundCommands.ofChat(conversation, working ? steps : undefined), [conversation, steps, working]);
  const commandsSummary = useMemo(() => BackgroundCommands.summary(commands), [commands]);
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [commandCard, setCommandCard] = useState<OpenedCommandCard>();
  const cardCommand = commandCard ? commands.find((command) => command.id === commandCard.id) : undefined;

  // The subagent that ran a command, by its name, or '' when Claude ran it.
  function startedBy(command: BackgroundCommandCall) {
    const parent = command.parent ? subagents.find((subagent) => subagent.call.id === command.parent) : undefined;
    return parent ? MapText.agentName(parent) : '';
  }

  function openCommand(id: string) {
    setCommandCard({ id, open: true });
  }

  function closeCommand() {
    setCommandCard((card) => card && { ...card, open: false });
  }

  // Said before the window paints, so the sidebar learns that an answer was an error in
  // the same frame as it learns that the run ended, and never shows the tab for a frame
  // with the green check of an answer that went well (see StatusIndicator).
  useLayoutEffect(() => {
    onFailedChange?.(failed);
  }, [failed]);

  // Whether Claude waits on you for something you haven't answered, said once the chat has
  // taken up its runs (caughtUp), as only then does it know, so a chat that starts over
  // leaves the tab as it was until then; and before the window paints, so the sidebar's
  // indicator changes in the same frame as the card that asks you comes or goes.
  useLayoutEffect(() => {
    if (caughtUp) onAskingChange?.(asking);
  }, [asking, caughtUp]);

  // Whether a command or subagent works on in the background of Claude's latest answer, said
  // as asking is.
  const hasBackgroundWork = claudeBusy && !working;
  useLayoutEffect(() => {
    if (caughtUp) onBackgroundWorkChange?.(hasBackgroundWork);
  }, [hasBackgroundWork, caughtUp]);

  // Whether anything is under way in the session: Claude works on a run, or something works
  // on in the background, which the sidebar shows as the session at work too, as the user
  // asked, unless Claude's latest answer is an error (see WorkReport).
  const busy = working || hasBackgroundWork;
  // Whether the session is at work, as the conversation is saved with it, so the app knows
  // it was closed on that work when it reopens, as the user asked of a session cut off
  // for a reason you didn't mean (see RestoredChats.opened): busy, once the chat has taken
  // up what Claude does (caughtUp), and until then as it was saved, so a chat that starts
  // over while Claude works doesn't save itself as idle meanwhile.
  const atWork = caughtUp ? busy : opening?.atWork === true;
  // Tells the sidebar when the session starts working by itself, when it stops, and when
  // Claude is done: once its answer has come and nothing is at work, or once the answer that
  // came is an error, unless the next queued message, or the one that asks Claude to pick up
  // a task, goes now (see below), which keeps the session at work (see WorkReport). A chat
  // that starts over tells it at once that its session was at work (atWork), before any chat
  // asks whether its own may run, so the project's limit counts it.
  const workReport = WorkReport.useWorkReport({ busy: atWork, working, nextGoes: nextGoes || taskGoes, failed, messages }, onWorkingChange, onDone);

  // Shows the prompt, with when it was sent and the files attached to it, and asks claude
  // (see ask) in the permission mode picked for it, with the model and effort level picked
  // for it (pick), in a new run. The prompt keeps the run's ID (runId), so a chat that takes
  // the run up can tell what it asked. Each file is { name, size, path, preview }, as the
  // text box hands it over. One that waited for the session's turn was sent before now
  // (sentAt, a Date.now() time).
  function run(text: string, permissionMode: string, files: SentFile[], pick: ModelPick, sentAt = Date.now()) {
    const id = crypto.randomUUID();
    setMessages((list) => [...list, { role: 'user', text, at: sentAt, files, runId: id }]);
    void ask(id, sentAt, text, permissionMode, files, pick);
  }

  // Sends a prompt in the conversation to the claude CLI (see ClaudeInput.main.ts), with
  // the files for Claude to read, in a new run with the ID id, and tells the sidebar
  // (onMessage, onWorkingChange), with when you sent it (sentAt, a Date.now() time). What
  // comes of it comes as run events (see below).
  async function ask(id: string, sentAt: number, text: string, permissionMode: string, files: SentFile[], pick: ModelPick) {
    const startedAt = Date.now();
    sentWith.current = { permissionMode, pick };
    runIdNow.current = id;
    setRunId(id);
    setSteps([]);
    askFor([]);
    setStopping(false);
    setWorkingSince(startedAt);
    if (!SlashCommand.matches(text)) onMessage?.(text);
    onWorkingChange?.(true, sentAt);
    const started = await BridgeRequest.result(() =>
      window.claude.ask({
        runId: id,
        tabId,
        prompt: text,
        ...claudeSession.forAsk(),
        permissionMode,
        pick,
        files: files.map((file) => file.path),
        cwd,
        formerFolders: formerFolders ?? [],
        hostId: host?.id,
      }),
    );
    // A run that couldn't start ends with what went wrong.
    if (started?.error && alive.current) {
      take(id, { id: `${id}:ask`, error: started.error, startedAt, at: Date.now(), final: true });
    }
  }

  // Sends what you sent last again, which Claude couldn't start on as it wasn't signed in
  // on the chat's host (see MessageToResend), now that it is, as account when claude names
  // one: as soon as the session may run (see goAgain), unless another message of yours waits
  // to.
  function sendAgain(account?: string) {
    if (!MessageToResend.in(messagesNow.current) || messageWaits || runIdNow.current !== null) return;
    setResend({ id: crypto.randomUUID(), account });
  }

  // Asks Claude again what it couldn't start on (see sendAgain), in the run with the ID id.
  // It goes as it did before, or in a chat that has reopened since, as the text box is set.
  // claude's session goes back to before it, so Claude gets it once. That takes another
  // claude, so while this one still has work in the background, which would end with it, the
  // session stays as it is.
  function goAgain({ id, account }: ResentMessage) {
    const message = MessageToResend.in(messagesNow.current);
    const sent = sentWith.current ?? sessionStore.kept(tabId, 'draft');
    setResend(undefined);
    if (!message || !sent) return;
    if (message.knowsResumeAt && !claudeBusy) claudeSession.rolledBack(message.resumeAt);
    setMessages((list) => MessageToResend.in(list)?.sentAgain(id, account) ?? list);
    void ask(id, Date.now(), message.text, sent.permissionMode, message.files, SavedModelPick.of(sent.pick));
  }

  // Once Claude is signed in on the chat's host, from here or from anywhere else in the
  // app, what you sent goes again by itself, as the card says, even while the tab is
  // hidden. In a chat that has reopened since you sent it, it would come out of nowhere, so
  // it goes once you ask instead (see SignInCard).
  HostSignIns.useOnSignedIn((account) => {
    if (messageToResend?.restored === false) sendAgain(account);
  }, host?.id);

  // An answer from the run with the ID id (see Conversation), which goes into the
  // conversation once, however many times it comes. The run ends with its last (final).
  // One that isn't came before messages steered into Claude's turn, which it answers
  // next: it goes above them, and Claude starts on them. Such an answer with nothing in
  // it and no steps is left out, such as one to a background task's note that claude
  // reads before the prompt when a session resumes, unless you stopped it. Whatever it
  // is, it's the answer to what you stopped, if you did, and one that says you stopped
  // Claude releases the queue (see releaseQueue).
  //
  // An answer names claude's session, which the next message continues, but for an error
  // in a fork that has no session yet (see SessionToResume.took).
  function take(id: string, answer: Answer) {
    claudeSession.took(answer);
    // An answer that doesn't say, such as one that never reached Claude, leaves the
    // last reading as it was.
    if (answer.context) setContext(answer.context);
    // How much of your plan is used, for every chat's text box, the banner and Settings.
    accountUsage.report(answer.usage);
    const current = id === runIdNow.current;
    if (current) {
      setSteps([]);
      askFor([]);
      setStopping(false);
      if (answer.stopped) releaseQueue();
    }
    if (!Conversation.leavesOut(answer)) setMessages((list) => Conversation.withAnswer(list, answer));
    if (!current) return;
    if (!answer.final) {
      setWorkingSince(answer.at);
      return;
    }
    // claude gives the session's name at the start of every turn once it has one, so
    // only a /rename's name counts as a new one: the last it gave.
    const prompt = messagesNow.current.find((message) => message.runId === id);
    if (answer.title && SlashCommand.isRename(prompt?.text ?? '')) onRename?.(answer.title);
    runIdNow.current = null;
    setRunId(undefined);
    setWorkingSince(undefined);
    // The sidebar learns the answer came once Claude is done (see above).
    workReport.answered(answer.at);
  }

  // What Claude waits on you to allow or deny in the run working now (list), which the
  // text box shows in its place. Each that's new is said through onPermission.
  function askFor(list: PermissionRequest[]) {
    permissionsNow.current = list;
    setPermissions(list);
    for (const request of list) {
      if (toldPermissions.current.has(request.id)) continue;
      toldPermissions.current.add(request.id);
      onPermission?.(request);
    }
  }

  // A run of this chat's that the main process has, as the chat takes it up (see below),
  // or that it tells the chat to take up as Claude starts on it, such as a turn Claude
  // starts by itself when a command it ran in the background ends: its answers that the
  // conversation wasn't saved with go into it, and one still working becomes the chat's
  // run, with when Claude started on what it's answering now (turnStartedAt), the steps
  // it has taken on it so far, what it waits on you for (asked), and whether you've
  // stopped it (stopped).
  function takeUp({ runId: id, finished, stopping: stopped, turnStartedAt, steps: taken, permissions: asked, answers }: RunRunEvent) {
    runIdNow.current = id;
    for (const answer of answers) take(id, answer);
    if (finished) return;
    setRunId(id);
    setWorkingSince(turnStartedAt);
    setSteps(givenAnswers.inSteps(taken, asked ?? []));
    askFor(asked ?? []);
    setStopping(Boolean(stopped));
    const lastSent = messagesNow.current.findLast((message) => message.role === 'user');
    onWorkingChange?.(true, lastSent?.at ?? turnStartedAt);
  }

  // A subagent or command of an earlier answer that works on in the background, as claude
  // says of it now (call). While it works, it's kept apart (background), so the
  // conversation, the map and the commands dialog show how it's doing without the
  // conversation being saved each time; once it has ended, it goes into the answer that
  // took it, which keeps how it ended.
  function updateBackgroundCall(call: ToolStep) {
    setBackground((calls) => BackgroundCalls.withCall(calls, call));
    if (!BackgroundCalls.isAtWork(call)) setMessages((list) => Subagents.withLatestCalls(list, new Map([[call.id, call]])));
  }

  // What comes of the chat's runs, as the main process tells it: each step Claude takes
  // in the run working now, as it takes it and again as it changes, what it waits on you
  // for, each time that changes, each answer, and how each subagent of an earlier answer
  // that works on in the background is doing. This listens here, above the Activity,
  // so what comes while the tab is hidden is there when it's shown. As the chat starts,
  // it asks for all the main process has of its runs (see RunEvents), which comes the
  // same way, after anything already on its way: so the chat takes up a run Claude is
  // still working on, and any answer that came while there was no chat to take it. Only
  // then does it know whether Claude is working (caughtUp).
  RunEvents.useRunEvents(tabId, {
    isUnderWay: (id) => id === runIdNow.current,
    showStep: (step) => setSteps((list) => StepList.withStep(list, step)),
    askFor,
    take,
    takeUp,
    updateBackgroundCall,
    setClaudeBusy,
    caughtUp: () => setCaughtUp(true),
    takeReport,
  });

  // A commit, pull request or preview Claude reported (reported), taken into the chat's
  // artifacts.
  // A new one, or a preview Claude reports again once it has changed it, opens the side
  // panel, even once you've closed it, but not in place of a change you're reading there that
  // waits for your answer (see SidePanelState.reported), and lights up in it as it arrives (see
  // ArtifactList).
  //
  // Right after a click, such as on Allow once, Chromium puts off what the page has to do, the
  // chat's next render among it, until it has drawn a frame, but not what the main process
  // tells the page. So a report can come before the chat has rendered with the next change that
  // Claude asks about, which waits for your answer all the same.
  function takeReport(reported: ReportedArtifact) {
    const earlier = artifactsNow.current;
    sidePanel.takeReport(earlier, reported, latestChange.isWaiting(permissionsNow.current));
    setArtifacts((list) => ChatArtifacts.withReport(list, reported));
  }

  // claude's session ID is taken from an answer before the answer is added to the
  // messages, so what's handed over has the newest, and a fork's forkFrom goes once it's
  // there. Nothing is handed over until there's a conversation, a message that waits to
  // start one, or a skill installed, and from then on each change is, even a rollback that
  // leaves the conversation empty (see rollBack), so the empty one is saved in its place.
  // It goes with whether the session is at work (atWork) and the queued messages, as they
  // change, for when the app reopens (see Chat).
  const handedOver = useRef(false);
  useEffect(() => {
    if (skills.length > 0) hadSkills.current = true;
    if (messages.length === 0 && queue.isEmpty() && !hadSkills.current && !handedOver.current) return;
    handedOver.current = true;
    onConversationChange?.({
      messages,
      ...claudeSession.saved(),
      context,
      ...(skills.length > 0 ? { skills } : {}),
      ...(artifacts.length > 0 ? { artifacts } : {}),
      ...(atWork ? { atWork } : {}),
      ...(queue.isEmpty() ? {} : { queue: queueMessages }),
    });
  }, [messages, context, skills, artifacts, atWork, queueMessages]);

  // The queue is kept as it changes, so a chat that starts over still has it (see above),
  // and so are the answers you've given that haven't gone.
  useEffect(() => {
    sessionStore.keep(tabId, 'queue', queueMessages);
  }, [queueMessages]);

  useEffect(() => {
    sessionStore.keep(tabId, 'heldAnswers', givenAnswers.unsent());
  }, [givenAnswers]);

  // Opens the change that the permission prompt asks about in the side panel, all of it, or
  // closes it while it's in view there, which goes back to what the panel showed as you opened
  // it. As it opens, its diff takes the focus, so the keyboard scrolls it.
  function toggleDiff() {
    if (sidePanel.now.shows('changes')) {
      sidePanel.closeDiff();
      return;
    }
    flushSync(() => sidePanel.openDiff());
    diffRef.current?.focus({ preventScroll: true });
  }

  // Whether the session may run now, with a message, or with your answer to what Claude
  // asked (answered), rather than wait its turn (see onRunOrWait above).
  function mayRun(answered: boolean) {
    return onRunOrWait?.(answered) ?? true;
  }

  // What has Claude work next goes in the effects below, each asking whether the session may
  // run: as Claude stops working, and again whenever there could be room for the session
  // (waiting.mayRun). They run before the window paints, as what they set here and in the
  // sidebar then shows in the same frame. A run the chat has only begun to take up
  // (runIdNow) goes before them.

  // The session leaves the line once nothing of it waits, as when you've taken back what
  // did, or its task is no longer at To do.
  const waitsAnswered = waiting?.answered;
  useLayoutEffect(() => {
    if (!caughtUp || waitsAnswered === undefined) return;
    const stillWaits = waitsAnswered ? waitingAnswers.length > 0 : nextGoes || resend !== undefined || taskPrompt !== undefined;
    if (!stillWaits) onLeaveLine?.();
  }, [caughtUp, waitsAnswered, waitingAnswers, nextGoes, resend, taskPrompt]);

  // Your answers to what Claude asked go first, together. They don't wait while Claude waits
  // on you for something else as well, as the session doesn't run until you've answered
  // that, nor go while Claude is stopping, which drops what it asked.
  useLayoutEffect(() => {
    if (!caughtUp || stopping || hostUnavailable || waitingAnswers.length === 0) return;
    if (asking || mayRun(true)) sendWaitingAnswers();
  }, [caughtUp, stopping, hostUnavailable, waitingAnswers, asking, waiting?.mayRun]);

  // Then what you sent before Claude was signed in on the chat's host (see sendAgain).
  useLayoutEffect(() => {
    if (!caughtUp || working || runIdNow.current !== null || hostUnavailable || !resend) return;
    if (mayRun(false)) goAgain(resend);
  }, [caughtUp, working, hostUnavailable, resend, waiting?.mayRun]);

  // Then the next queued message, unless you're editing it, or Claude's latest answer was an
  // error: then it waits for you, and the rest with it (nextGoes). While the session waits
  // its turn, the message does at the front of the queue (see MessageQueue.withNextInLine),
  // and in a session on a host, until the app reaches it.
  useLayoutEffect(() => {
    if (!caughtUp || working || runIdNow.current !== null || !nextGoes || (heldMessage && hostUnavailable)) return;
    if (mayRun(false)) sendNext();
    else setQueue(queue.withNextInLine(Date.now()));
  }, [caughtUp, working, hostUnavailable, queue, nextGoes, waiting?.mayRun]);

  // And when no queued message goes, the one that asks Claude to pick up the session's task,
  // if it's at To do (see taskGoes).
  useLayoutEffect(() => {
    if (!caughtUp || working || runIdNow.current !== null || nextGoes || !taskGoes) return;
    if (mayRun(false)) sendTaskPrompt();
  }, [caughtUp, working, nextGoes, taskGoes, waiting?.mayRun]);

  // Sends the message that goes next from the queue. Those released by a stop go together,
  // as one (see releaseQueue).
  function sendNext() {
    const next = queue.next();
    if (!next) return;
    setQueue(queue.withoutNext());
    run(next.text, next.permissionMode, next.files, next.pick, next.sentAt);
  }

  // Asks Claude to pick up the session's task, with the picks the text box has for the next
  // message.
  function sendTaskPrompt() {
    if (taskPrompt === undefined) return;
    const { permissionMode, pick } = NextMessagePicks.of(sessionStore.kept(tabId, 'draft'));
    onTaskPromptSent?.();
    run(taskPrompt, permissionMode, taskImages ?? [], pick, waitingSince);
  }

  // Sends your answers that wait for the session's turn, which no longer waits then.
  function sendWaitingAnswers() {
    onLeaveLine?.();
    for (const each of waitingAnswers) void sendAnswer(each);
  }

  // Runs the session now, as you ask while it waits its turn (see WaitingRow), though that
  // takes its project past the limit.
  function startNow() {
    if (waitingAnswers.length > 0) sendWaitingAnswers();
    else if (resend) goAgain(resend);
    else if (heldMessage) sendNext();
    else if (taskWaits) sendTaskPrompt();
  }

  // Takes back what waits for the session's turn, before Claude has started on it, from the
  // text box's Stop button, Escape or Ctrl+C, as they stop Claude while it works: your
  // message goes back in the text box, with those queued after it, one of which would wait
  // in its place otherwise, but for one you're editing. Claude isn't asked to pick up the
  // task either, and what was to go again, now that Claude is signed in, is yours to send
  // again from its card.
  function stopWaiting() {
    if (resend) {
      setResend(undefined);
      return;
    }
    if (taskWaits) onStoppedWaiting?.();
    giveBack(queue.toTakeBack());
    setQueue(queue.withoutTakenBack());
  }

  // Puts messages you sent (messages) back in the text box, as one (see TextBox).
  function giveBack(messages: WrittenMessage[]) {
    if (messages.length > 0) setTakenBack({ id: takenBackIds.newId(), ...JoinedMessages.of(messages) });
  }

  // Releases the messages waiting in the queue, as stopping Claude does (see stop), and
  // again as the answer that says you stopped it comes, for those you queued meanwhile,
  // which also comes when you deny what Claude asks for (see take). As the user asked,
  // once Claude is done they go at once, as one message, rather than one per answer (see
  // MessageQueue). Those you queue after that go as usual.
  function releaseQueue() {
    setQueue((now) => now.released());
  }

  // Stops what Claude is working on, from the text box's Stop button, Escape or Ctrl+C
  // (see handleKeyDown), as Esc does in Claude Code: claude ends its turn and any command
  // it's running, and its answer says you stopped it (see ClaudeInput.main.ts). It keeps
  // the session, so your next message carries on the conversation. A message steered in
  // that Claude hadn't read yet is answered next, as in the Claude Code extension for VS
  // Code, and then the queue, which the stop releases, goes at once (see releaseQueue). An
  // answer in your own words that waits for the session's turn goes back in the text box, as
  // Claude drops what it asked. Until the answer comes, the button says Claude is stopping.
  async function stop() {
    const id = runIdNow.current;
    if (!id || stopping) return;
    setStopping(true);
    releaseQueue();
    giveBack(givenAnswers.messages());
    setGivenAnswers((now) => now.withoutMessages());
    const result = await BridgeRequest.result(() => window.claude.stop(id));
    // A run that had already ended has its answer on its way, which shows instead.
    if (result?.error && alive.current && runIdNow.current === id) setStopping(false);
  }

  // Escape stops Claude while it works, from anywhere in the chat, as in the Claude Code
  // extension for VS Code, or with the focus outside it (see KeysPressedOutside), and so
  // does Ctrl+C with nothing selected, as in a terminal (see StopKeys.isStopKey). Not a key
  // that something in the chat has taken for itself (defaultPrevented), such as an Escape
  // that closes a menu, ends the edit of a queued message or puts back a queued message
  // you're dragging, or an Escape or Ctrl+C that denies what Claude asks for (see
  // PermissionPrompt and ChangeView), nor one that's still held down from that (repeat).
  // While the side panel covers the chat, such an Escape closes the panel instead, and while
  // you dictate into the text box, it cancels that, so it takes another to stop Claude. While
  // what you sent waits for the session's turn to run, they take it back (see stopWaiting).
  // Ctrl+Shift+B, or Cmd+Shift+B, opens and closes the side panel from anywhere in the chat
  // (see SidePanelShortcut).
  function handleKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    if (SidePanelShortcut.matches(event)) {
      event.preventDefault();
      sidePanel.toggle();
      return;
    }
    if (event.repeat) return;
    if (event.key === 'Escape' && sidePanelCovers) {
      event.preventDefault();
      sidePanel.toggle();
      return;
    }
    if (event.key === 'Escape' && dictation.isOn()) {
      event.preventDefault();
      dictation.cancel();
      return;
    }
    if ((!working && !messageWaits) || !StopKeys.isStopKey(event)) return;
    event.preventDefault();
    if (working) stop();
    else stopWaiting();
  }

  const chatRef = KeysPressedOutside.useKeysPressedOutside<HTMLDivElement>(active, handleKeyDown);

  // A message from the text box: sent now, or queued while Claude works or while
  // messages wait their turn, or while the chat is still taking up its runs. Messages
  // that wait for it, after Claude's latest answer was an error (see nextGoes), don't
  // hold it back: it goes first. When the session has to wait its turn to run, so does the
  // message, at the front of the queue, and the session takes its name all the same. While
  // Claude waits on your answer to the questions it asks you, it answers them in your own
  // words instead (see answerInOwnWords).
  function send(text: string, permissionMode: string, files: SentFile[], pick: ModelPick) {
    const [asked] = givenAnswers.unanswered(questionRequests);
    const id = runIdNow.current;
    if (asked && id) {
      answerInOwnWords(id, asked.id, { text, files, permissionMode, pick });
      return;
    }
    const message = { id: crypto.randomUUID(), text, files, permissionMode, pick };
    if (!caughtUp || working || messageWaits || (!queue.isEmpty() && !failed)) {
      setQueue((now) => now.withLast(message));
    } else if (mayRun(false)) {
      run(text, permissionMode, files, pick);
    } else {
      setQueue((now) => now.withFirst({ ...message, sentAt: Date.now() }));
      if (!SlashCommand.matches(text)) onMessage?.(text);
    }
  }

  // Answers the questions Claude asks you in its request with the ID requestId, in the run
  // with the ID id, with a message from the text box (message) in place of picking: what
  // you wrote, with the paths of the files you attached, for Claude to read, which claude
  // gives Claude as your reply (see QuestionsAnswer), and the conversation shows where
  // Claude asked (see QuestionStep).
  function answerInOwnWords(id: string, requestId: string, message: MessageToQueue) {
    const attached = message.files.map((file) => file.path);
    const reply = attached.length > 0 ? `${message.text}\n\nAttached files:\n${attached.join('\n')}` : message.text;
    const answer: QuestionsAnswer = { runId: id, requestId, reply };
    void giveAnswer({ answer, message });
  }

  // Your answer (decision) to what Claude asks you to allow (request), from the permission
  // prompt, or from the change in the side panel, which then says what you answered, and gives
  // the chat back where it covers it. When allowing it for the session switches Claude to another
  // permission mode, such as Accept Edits for every edit, the chat's later messages go in it too.
  // If the answer can't go, the prompt says why (see GivenAnswers.errorOf).
  async function answerPermission(request: PermissionRequest, decision: string) {
    if (!runId || givenAnswers.isOnItsWay(request.id)) return;
    latestChange.answered(request.id, decision);
    sidePanel.answered();
    const answer: PermissionAnswer = { runId, requestId: request.id, decision };
    const { error } = await giveAnswer({ answer });
    if (!error && decision === 'allow-session' && request.sessionMode) setSwitchedMode({ id: request.id, mode: request.sessionMode });
  }

  // Your answer to something Claude waits on you for (given), from the card that asks you,
  // or in your own words from the text box: it goes to claude at once, unless Claude would
  // go on from it while the session has to wait its turn to run. Then it's held until it's
  // the session's turn (see waitingAnswers). It never waits while Claude waits on you for
  // something else as well, nor when it denies what Claude asked, which stops Claude.
  // Resolves with why it couldn't go, for the card to say.
  async function giveAnswer(given: HeldAnswer): Promise<SendResult> {
    const { requestId } = given.answer;
    const denies = RequestAnswers.isPermissionAnswer(given.answer) && given.answer.decision === 'deny';
    const others = givenAnswers.unanswered(permissions).some((request) => request.id !== requestId);
    if (denies || others || mayRun(true)) return sendAnswer(given);
    setGivenAnswers((now) => now.holding(given));
    setSteps((list) => givenAnswers.holding(given).inSteps(list, permissions));
    return {};
  }

  // Sends your answer to claude, which takes what it asked off its requests once it has it.
  // If claude no longer waits on it, as when you've just stopped Claude, one in your own
  // words is queued, as any other message sent while Claude works.
  async function sendAnswer({ answer, message }: HeldAnswer): Promise<SendResult> {
    setGivenAnswers((now) => now.sending([answer.requestId]));
    const result = await BridgeRequest.result(() =>
      RequestAnswers.isPermissionAnswer(answer) ? window.claude.answerPermission(answer) : window.claude.answerQuestions(answer),
    );
    if (!result.error || !alive.current) return result;
    const { error } = result;
    setGivenAnswers((now) => now.notSent(answer.requestId, error));
    if (message) setQueue((now) => now.withLast({ id: crypto.randomUUID(), ...message }));
    return result;
  }

  // Lets go of each answer once claude has it, or has dropped what it was to. What you wrote
  // in one that hadn't gone, as when Claude's turn ends in an error meanwhile, goes to the
  // front of the queue.
  useEffect(() => {
    if (!caughtUp) return;
    const undelivered = givenAnswers.undelivered(permissions).map((message) => ({ id: crypto.randomUUID(), ...message }));
    if (undelivered.length > 0) setQueue((now) => now.withFirst(...undelivered));
    setGivenAnswers((now) => now.withoutGone(permissions));
  }, [caughtUp, givenAnswers, permissions]);

  // A message steered into Claude's turn, from the queue or straight from the text box
  // (see QueuedMessages), with when it went (at): it leaves the queue and shows in the
  // conversation as one you sent, keeping its ID (steerId) for an earlier answer to go
  // above it while Claude hasn't taken it in.
  function addSteered({ id, text, files, at }: { id: string; text: string; files: SentFile[]; at: number }) {
    setQueue((now) => now.without(id));
    setMessages((list) => [...list, { role: 'user', text, at, files, steerId: id }]);
    if (!SlashCommand.matches(text)) onMessage?.(text);
    onWorkingChange?.(true, at);
  }

  // Forks the conversation at the reply at index, as its Fork button asks (see
  // MessageList): hands onFork the new conversation (see ForkedChat), with what the fork
  // starts with picked, and resolves with what the page says of it, for the button to show.
  async function fork(index: number): Promise<ForkResult> {
    const forked = ForkedChat.at(messages, index, { context, skills });
    if (!forked || !onFork) return {};
    return onFork(forked, NextMessagePicks.ofFork(sessionStore.kept(tabId, 'draft')));
  }

  // Asks for a rollback to before the turn that ends with the answer at index, as its
  // Roll back button does (see Rollback.points): the confirmation opens, and says what the
  // rollback would do to the files in the conversation's latest session. Not while Claude
  // works, or is about to once it's the session's turn to run, nor before the chat knows
  // whether it does (caughtUp).
  function askRollback(index: number) {
    const point = Rollback.points(messages).get(index);
    if (!point || working || messageWaits || !caughtUp) return;
    void rollback.ask(index, { messageId: point.messageId, sessionId: claudeSession.latest(), cwd, host });
  }

  // The rollback's confirmation closing, as you cancel it.
  function closeRollback(open: boolean) {
    if (!open) rollback.cancel();
  }

  // Rolls the conversation back as you confirmed (see askRollback), once the main process
  // has done its part (see RollbackConfirmation.carryOut): the chat drops the turn and all
  // after it, and its next message goes on from claude's session as it was at the end of the
  // answer before it (resumeAt), or starts a new conversation when there's none. The context
  // reading goes with the answer it was taken after. When the main process couldn't, or
  // Claude has started working since, nothing changes, and the confirmation says why.
  async function rollBack() {
    const index = rollback.confirmable();
    if (index === undefined) return;
    const point = Rollback.points(messagesNow.current).get(index);
    if (!point || working) {
      rollback.refuse(working ? 'Claude is working. Stop it before rolling back.' : "This can't be rolled back any more.");
      return;
    }
    const done = await rollback.carryOut({ tabId, sessionId: claudeSession.latest(), messageId: point.messageId, cwd });
    if (!done || !alive.current) return;
    claudeSession.rolledBack(point.resumeAt);
    setContext(undefined);
    setMessages((list) => list.slice(0, point.start));
    rollback.finish();
  }

  return (
    // Hidden, React keeps everything below but shows none of it, and pauses its
    // effects until it's shown again.
    <Activity mode={active ? 'visible' : 'hidden'}>
      {/* "user" turns the movement off when the system is set to reduce motion. */}
      <MotionConfig reducedMotion="user">
        {/* Fills the panel beside the sidebar (see CentrePanel), under the banner that
            says the host is offline, which runs across the whole panel, with the side
            panel at its right (ChatSidePanel). The conversation and the text box sit in a
            column that stays where it is in the window as the panels beside the chat
            change (see ColumnArea.ref), and comes no closer than 16px to the chat's left
            edge, or 44px to its right. As the user asked, that keeps room at the right
            for the conversation's scrollbar (see TurnMinimap), 24px wide, 4px in from
            the edge and 16px clear of the text, so when the side panel narrows the chat,
            the column narrows and the scrollbar stays. Where the side panel covers the
            chat, the chat is out of reach. */}
        <div ref={chatRef} data-chat="" onKeyDown={(event) => handleKeyDown(event.nativeEvent)} className="flex h-full flex-col bg-background">
          {host && hostStatus !== 'connected' && (
            <HostOfflineBanner host={host} status={hostStatus} saved={started} onRetry={() => hostStatuses.retry(host.id)} />
          )}
          {/* Clip, not hidden: a hidden row could still be scrolled to the side panel as it
              slides (see ResizablePanel). */}
          <div ref={rowRef} className="relative flex min-h-0 flex-1 overflow-clip">
            <div ref={ColumnArea.ref} inert={sidePanelCovers} className="flex min-h-0 min-w-0 flex-1 flex-col pr-11 pl-4">
              {/* The conversation starts 44px down, under the side panel's button in the
                  top right corner, and a bar that keeps your last message in view. */}
              {started && (
                <Profiler id={`conversation:${tabId}`} onRender={recordRender}>
                  <MessageList
                    messages={shown}
                    workingSince={workingSince}
                    steps={steps}
                    questions={questionRequests}
                    runId={runId}
                    waiting={waits && waiting}
                    projectName={project?.name}
                    cwd={cwd}
                    signInHost={signInHost}
                    onAnswer={(given) => giveAnswer({ answer: given })}
                    onStartNow={hostUnavailable ? undefined : startNow}
                    onChangeLimit={() => setLimitOpen(true)}
                    onRollback={askRollback}
                    onFork={fork}
                    onOpenCommand={openCommand}
                    onSendAgain={messageToResend && !resend ? sendAgain : undefined}
                  />
                </Profiler>
              )}
              {/* Centred until the first message, then docked at the bottom, 12px above the
                  panel's edge, in the panel's column (centre-column), which stays put as the
                  panels beside it change. The box is as wide as the column from the start, as
                  each page is, and the move is a layout animation. */}
              <motion.div
                layout="position"
                transition={{ layout: SETTLE }}
                className={`centre-column ${started ? 'pb-3' : 'my-auto'}`}
              >
                <Profiler id={`text-box:${tabId}`} onRender={recordRender}>
                  <TextBox
                    tabId={tabId}
                    folder={cwd}
                    forkedFrom={formerFolders?.at(-1)}
                    host={host}
                    skills={skills}
                    placeholder={
                      questionRequests.length > 0 ? 'Or answer in your own words' : started ? 'Message Claude' : 'Explain how this project is structured'
                    }
                    unavailable={hostUnavailable}
                    started={started}
                    working={working}
                    waiting={waits}
                    stopping={stopping}
                    runId={runId}
                    queue={queued}
                    editing={queue.edited()}
                    takenBack={takenBack}
                    permissions={permissionRequests}
                    answering={askedFirst !== undefined && givenAnswers.isOnItsWay(askedFirst.id)}
                    answerError={askedFirst && givenAnswers.errorOf(askedFirst.id)}
                    diffOpen={sidePanel.now.shows('changes')}
                    switchedMode={switchedMode}
                    signingIn={signInHost !== undefined}
                    covered={sidePanelCovers}
                    dictation={dictation}
                    context={context}
                    agents={agents}
                    onOpenAgentMap={() => setMapOpen(true)}
                    commands={commandsSummary}
                    onOpenCommands={() => setCommandsOpen(true)}
                    onSend={send}
                    onStop={messageWaits ? stopWaiting : stop}
                    onAnswer={answerPermission}
                    onDiffToggle={toggleDiff}
                    onSteered={addSteered}
                    onEditQueued={(id) => setQueue((now) => now.withEdit(id))}
                    onDeleteQueued={(id) => setQueue((now) => now.without(id))}
                    onReorderQueue={(ids) => setQueue((now) => now.reordered(ids))}
                    onSaveEdit={(text, files) => setQueue((now) => now.withSavedEdit({ text, files }))}
                    onCancelEdit={() => setQueue((now) => now.withoutEdit())}
                    onSkillsChange={setSkills}
                    onOpenSkills={() => onOpenSkills?.()}
                    onOpenUsage={() => onOpenUsage?.()}
                  />
                </Profiler>
              </motion.div>
            </div>
            <ChatSidePanel
              tabId={tabId}
              panel={sidePanel.now}
              active={active}
              change={latestChange.now}
              request={askedFirst?.id === latestChange.now?.id ? askedFirst : undefined}
              answering={askedFirst !== undefined && givenAnswers.isOnItsWay(askedFirst.id)}
              answerError={askedFirst && givenAnswers.errorOf(askedFirst.id)}
              diffRef={diffRef}
              artifacts={artifacts}
              cwd={cwd}
              host={host}
              onToggle={sidePanel.toggle}
              onTabChange={sidePanel.showTab}
              onAnswer={answerPermission}
            />
          </div>
        </div>
        {/* Outside the chat's keys, so Escape in the map only closes it, and doesn't
            stop Claude too. A hidden chat hides its map, its commands dialog and a
            command's card, a rollback's confirmation and the project's settings. */}
        <AgentMap
          open={mapOpen && active}
          onOpenChange={setMapOpen}
          subagents={subagents}
          session={mapSession}
          runId={runId}
          renderText={(step) => <StepText step={step} cwd={cwd} />}
        />
        <CommandsDialog open={commandsOpen && active} onOpenChange={setCommandsOpen} commands={commands} startedBy={startedBy} tabId={tabId} />
        {cardCommand && (
          <CommandCard
            open={(commandCard?.open ?? false) && active}
            command={cardCommand}
            startedBy={startedBy(cardCommand)}
            tabId={tabId}
            onBack={closeCommand}
            onClose={closeCommand}
          />
        )}
        <RollbackDialog
          open={rollback.isOpen() && active}
          onOpenChange={closeRollback}
          preview={rollback.preview()}
          busy={rollback.isBusy()}
          error={rollback.error()}
          onConfirm={rollBack}
        />
        {project && (
          <ProjectSettingsDialog
            open={limitOpen && active}
            onOpenChange={setLimitOpen}
            project={project}
            host={host}
            forLimit
            onSave={(settings) => onSaveProjectSettings?.(settings)}
          />
        )}
      </MotionConfig>
    </Activity>
  );
}
