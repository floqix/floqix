import { Activity, Profiler, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { motion, MotionConfig } from 'motion/react';
import type { Transition } from 'motion/react';
import { AgentMap } from './components/agent-map/AgentMap';
import { MapText } from './components/agent-map/mapText';
import { ChatSidePanel } from './components/chat-side-panel/ChatSidePanel';
import { CommandCard } from './components/command-card/CommandCard';
import { CommandsDialog } from './components/commands-dialog/CommandsDialog';
import { HostOfflineBanner } from './components/HostOfflineBanner';
import { MessageList, renderStepText } from './components/message-list/MessageList';
import type { ForkResult } from '@/lib/interfaces/ForkResult';
import { RollbackDialog } from './components/RollbackDialog';
import { TextBox } from './components/text-box/TextBox';
import type { AskedRollback } from './lib/interfaces/AskedRollback';
import { BackgroundCalls } from './lib/backgroundCalls';
import { BackgroundCommands, type BackgroundCommandCall } from './lib/backgroundCommands';
import { BridgeRequest } from './lib/bridgeRequest';
import { ChatArtifacts } from './lib/chatArtifacts';
import { Conversation } from './lib/conversation';
import { Dictation } from './lib/dictation/dictation';
import { LatestAsk } from './lib/latestAsk';
import { MessageToResend } from './lib/messageToResend';
import { NextMessagePicks } from './lib/nextMessagePicks';
import { QueueRelease } from './lib/queueRelease';
import { Rollback } from './lib/rollback/rollback';
import { RunEvents } from './lib/runEvents';
import { SessionToResume } from './lib/sessionToResume';
import { WorkReport } from './lib/workReport';
import { SidePanelOpening } from './lib/sidePanelOpening';
import { SidePanelShortcut } from './lib/sidePanelShortcut';
import { SlashCommand } from './lib/slashCommand';
import { StopKeys } from './stopKeys';
import { Subagents } from './subagents';
import { AccountUsage } from '@/services/accountUsage';
import { HostSignIns } from '@/services/hostSignIns';
import type {
  Answer,
  Chat,
  Host,
  ModelPick,
  PermissionMode,
  PermissionRequest,
  ReportedArtifact,
  RollbackPreview,
  RunEvent,
  SavedChat,
  SentFile,
  Step,
  ToolStep,
} from '@/lib/bridge';
import { HostStatuses } from '@/lib/hostStatuses';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { PagePerformance } from '@/services/page-performance/pagePerformance';
import { RestoredChats } from '@/lib/restoredChats';
import { SessionStore } from '@/lib/sessionStore';
import { ColumnArea } from '@/lib/columnArea';

// How the text box glides from the middle of the chat to the bottom on the first send.
const SETTLE: Transition = { duration: 0.5, ease: [0.22, 1, 0.36, 1] }; // ease-out-quint

// The steps so far with step, which claude sent as it took it or as it changed, in the
// place of the one with its ID, or added at the end.
function withStep(steps: Step[], step: Step) {
  const index = steps.findIndex((each) => each.id === step.id);
  return index < 0 ? [...steps, step] : steps.with(index, step);
}

// A run of a chat's that the main process has, as it tells a chat that takes it up (see
// takeUp below).
type RunToTakeUp = Extract<RunEvent, { type: 'run' }>;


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
// and closes (ChatSidePanel). Each chat's starts closed, opens by itself as Claude reports
// a new commit, pull request or preview in it, until you close it, and stays as you leave
// it until the app closes (see SidePanelOpening and kept).
//
// Where Claude Code would ask you before Claude acts, such as before it edits a file
// that an ask rule in the project's settings protects, Claude waits on you: what it
// waits on (permissions) takes the text box's place, for you to allow or deny (see
// PermissionPrompt). Questions Claude asks you are asked in the conversation instead,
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
// In a session that works on a task, the chat asks Claude to pick the task up while it's
// at To do, as the user asked, with a message it sends by itself (taskPrompt, undefined
// while there's none to send; see Sessions.taskPromptOf): once Claude isn't working and no
// queued message goes first, whether you've opened the chat or not. onTaskPromptSent() says
// it has gone.
//
// onMessage(text) says what you said to the agent as you send it, or as it goes again (see
// sendAgain), but not a slash command, so the sidebar can name the tab after it, and put
// the task the session works on in progress. onRename(title) says the name a /rename gave
// the session, once claude reports it. onWorkingChange(working, at) says
// when Claude starts working on a message you sent (true, when you sent it) and when
// it's done, as onDone below has it (false, when its answer came), so the sidebar can
// show it: an answer with a queued message to go next leaves Claude at work, and so, as
// the user asked, do commands and subagents that work on in the background of an
// answer, until they've ended and Claude has answered what came of them.
// onFailedChange(failed) says whether Claude's latest answer was an error, or a note
// that none came, as the chat opens and whenever that changes; the next message you
// send clears it. onDone(failed) says when Claude is done and waits for you: its answer
// came, or what went wrong (failed), no queued message goes next, and nothing works on
// in the background.
//
// The chat is the one of the tab numbered tabId. It starts from the conversation saved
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
// SessionSkills in lib/session-skills/sessionSkills.main.ts). The usage-limit sign under
// the text box opens Settings' Usage tab (onOpenUsage; see UsageLimitSign).
//
// What Claude made in the chat and reported, its artifacts, such as the commits it made
// and the pull requests it opened (see ChatArtifacts in lib/chatArtifacts.ts), the chat
// keeps with the conversation too, and its side panel shows, opening by itself as a new
// one arrives (see takeReport and ChatSidePanel).
//
// React's Profilers time the conversation and the text box apart, for the Performance
// page to show which renders as you type (see recordRender).
//
// A chat can start over while the app runs, as when the page reloads or a change to its
// code is hot-loaded under npm run dev (see scripts/dev.ts): it then takes up its
// conversation as it was last saved (see SessionStore.keptChat), and its queue and
// what's in its text box as they were (see SessionStore.kept), and picks up what
// Claude is doing from the main process (see the run events below), so nothing is
// lost on the way.
//
// A chat in a project works in the project's folder (cwd): claude starts there, as if
// it had been started from that folder. Without one, it starts where the app did.
//
// A chat in a project on a host runs there (host): its claude runs on the host, in the
// project's folder there (see TabClaude in lib/tab-claude/tabClaude.main.ts). While the
// app can't reach the host (see HostStatuses), a strip across the top of the chat says
// so, with Retry (HostOfflineBanner), and the text box keeps what you write but won't
// send it, saying when you can. A rollback there leaves the files as they are, as the app
// can't put back files on a host yet (see askRollback). When Claude isn't signed in there,
// a card in place of its answer signs it in (see SignInCard), and once it has, what you
// sent goes again (see sendAgain).
//
// The conversation can be forked at a reply of Claude's (see fork below):
// onFork(conversation) hands over a new conversation, with the messages up to that
// reply, for the page to open in a tab of its own, and resolves with what kept it from
// opening, if anything ({ error }). A chat that starts from one has no claude session of
// its own until you send it a message: its first starts one from this chat's, as it was
// at that reply (forkFrom), which it goes on in from then on, while this chat carries on
// as it was. A fork works in a git worktree of its own (cwd), and its first message tells
// its Claude the folders its conversation worked in before it was forked
// (formerFolders), whose files are the other sessions' (see
// ClaudeSession.forkedFolderNote in claudeSession.main.ts).
//
// While Claude isn't working, the conversation can be rolled back to before one of its
// exchanges (see rollBack below): once you confirm (see RollbackDialog), the files Claude
// changed since go back as they were, the chat drops the exchange and all after it, and
// its next message goes on from claude's session as it was at the answer before it, in
// a session of its own, as a fork's first message does (forkFrom).
interface ClaudeInputProps {
  tabId: number;
  active?: boolean;
  cwd: string | undefined;
  host?: Host;
  formerFolders?: string[];
  restored?: SavedChat;
  taskPrompt?: string;
  onTaskPromptSent?: () => void;
  onMessage?: (text: string) => void;
  onRename?: (title: string) => void;
  onWorkingChange?: (working: boolean, at: number) => void;
  onFailedChange?: (failed: boolean) => void;
  onDone?: (failed: boolean) => void;
  onPermission?: (request: PermissionRequest) => void;
  onAskingChange?: (asking: boolean) => void;
  onConversationChange?: (conversation: Chat) => void;
  onFork?: (conversation: Chat) => Promise<ForkResult | undefined>;
  onOpenSkills?: () => void;
  onOpenUsage?: () => void;
}

export function ClaudeInput({
  tabId,
  active = true,
  cwd,
  host,
  formerFolders,
  restored,
  taskPrompt,
  onTaskPromptSent,
  onMessage,
  onRename,
  onWorkingChange,
  onFailedChange,
  onDone,
  onPermission,
  onAskingChange,
  onConversationChange,
  onFork,
  onOpenSkills,
  onOpenUsage,
}: ClaudeInputProps) {
  // The conversation the chat starts from (see above).
  // Where the chat keeps its conversation and its queue (see SessionStore).
  const sessionStore = SessionStore.useSessionStore();
  const [opening] = useState<SavedChat | undefined>(() => sessionStore.keptChat(tabId) ?? restored);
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
  // When Claude started on what it's working on (a Date.now() time), or null while it
  // isn't working.
  const [workingSince, setWorkingSince] = useState<number | null>(null);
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
  // The messages waiting their turn, the next first: each { id, text, files,
  // permissionMode, pick }, as the text box handed it over. A chat that starts over has
  // them still, and so does one the app reopens on, which saved them with its
  // conversation.
  const [queue, setQueue] = useState(() => sessionStore.kept(tabId, 'queue') ?? opening?.queue ?? []);
  // Whether the side panel at the chat's right is open (see ChatSidePanel), or closed once
  // you've closed it, from the first time it opens, and closed until then (see
  // SidePanelOpening).
  const [sidePanel, setSidePanel] = useState(() => sessionStore.kept(tabId, 'sidePanel'));
  // The side panel's tab you last opened (see ChatSidePanel), from the first time you
  // change it, and Artifacts until then.
  const [sidePanelTab, setSidePanelTab] = useState(() => sessionStore.kept(tabId, 'sidePanelTab'));
  // The ID of the queued message being edited in the text box, or null.
  const [editingId, setEditingId] = useState<string | null>(null);
  // What you're saying into the text box instead of typing it, which the chat keeps for its
  // Escape (see handleKeyDown).
  const dictation = Dictation.useDictation();
  // The ID of the claude run working now (see ClaudeInput.main.ts), which messages can
  // be steered into (see QueuedMessages), or null.
  const [runId, setRunId] = useState<string | null>(null);
  // The steps Claude has taken on what it's answering now, as claude sends them, for the
  // conversation to show while it works. Each answer keeps its own.
  const [steps, setSteps] = useState<Step[]>([]);
  // The subagents and commands of earlier answers still at work in the background, by
  // their calls' IDs, each as claude last said of it (see updateBackgroundCall), and the
  // conversation as the chat shows it, with each of them as it is now.
  const [background, setBackground] = useState<ReadonlyMap<string, ToolStep>>(() => new Map());
  const shown = useMemo(() => Subagents.withLatestCalls(messages, background), [messages, background]);
  // What Claude waits on you to allow or deny in the run working now, the oldest first,
  // as the main process tells it (see PermissionRequest in src/lib/bridge.ts), and the
  // IDs of those said through onPermission already.
  const [permissions, setPermissions] = useState<PermissionRequest[]>([]);
  const toldPermissions = useRef(new Set<string>());
  // Whether the chat has taken up what the main process has of its runs (see the run
  // events below). Until then it can't know whether Claude is working, so a message you
  // send waits in the queue.
  const [caughtUp, setCaughtUp] = useState(false);
  // Which of the claude CLI's sessions the next prompt goes on in: the one it named for
  // this conversation, so that each prompt continues it, or in a chat forked from
  // another's, or rolled back, that has none of its own yet, where its next message starts
  // one from (see above).
  const claudeSession = SessionToResume.useSessionToResume(opening);
  // How the last message you sent since the chat opened went, in which permission mode and
  // with which model and effort level, for it to go again as it did (see sendAgain).
  const sentWith = useRef<{ permissionMode: PermissionMode; pick: ModelPick } | undefined>(undefined);
  // The rollback you've asked for, while its confirmation is open (see rollBack), and
  // which ask for one is the latest, so what the main process says of an earlier one that
  // you closed goes nowhere.
  const [rollback, setRollback] = useState<AskedRollback | null>(null);
  const rollbackAsks = LatestAsk.useLatestAsk();
  // The run working now, the messages and the artifacts, as of the last change, for the
  // run events.
  const runIdNow = useRef<string | null>(null);
  const messagesNow = useRef(messages);
  useLayoutEffect(() => {
    messagesNow.current = messages;
  }, [messages]);
  const artifactsNow = useRef(artifacts);
  useLayoutEffect(() => {
    artifactsNow.current = artifacts;
  }, [artifacts]);
  // False once the chat has gone, so a run it started no longer reports to the page.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const started = messages.length > 0;
  const working = workingSince !== null;
  const last = messages.at(-1);
  const failed = last?.role === 'error';
  // The chat's host, while the conversation ends with Claude not being signed in there, for
  // a card to sign it in; and what you sent that it couldn't start on, if there's any (see
  // sendAgain).
  const signInHost = last?.role === 'error' && last.signIn ? host : undefined;
  const messageToResend = useMemo(() => MessageToResend.in(messages), [messages]);
  // Whether the next queued message goes as soon as Claude isn't working, as it does
  // unless you're editing it, or Claude's latest answer was an error: as the user asked
  // of a session cut off or stopped by a problem, the queue then waits until you've sent
  // your next message, which goes first, so the session stays marked failed until you
  // pick it up again (see the queue below).
  const nextGoes = queue.length > 0 && queue[0].id !== editingId && !failed;
  // Whether Claude is asked to pick up the session's task as soon as it isn't working, when
  // no queued message goes first (see taskPrompt above): only while the app reaches the
  // session's host, but even when Claude's latest answer was an error, as you've set the
  // task to To do for Claude to go on with it.
  const taskGoes = taskPrompt !== undefined && !hostUnavailable;
  const asking = permissions.length > 0;
  // What Claude waits on you for, apart: the questions it asks you, which the
  // conversation asks where Claude asked them (see QuestionStep), and the rest, to allow
  // or deny, which take the text box's place (see PermissionPrompt).
  const questionRequests = useMemo(() => permissions.filter((request) => request.questions), [permissions]);
  const permissionRequests = useMemo(() => permissions.filter((request) => !request.questions), [permissions]);
  // The subagents the conversation has started, for the pill under the text box and the
  // map of them it opens (see AgentMap), and what the map says of the conversation: its
  // first message, as its title, whether Claude works on it, and its context.
  const subagents = useMemo(() => Subagents.ofChat(shown, working ? steps : null), [shown, steps, working]);
  const agents = useMemo(() => Subagents.summary(subagents), [subagents]);
  const [mapOpen, setMapOpen] = useState(false);
  const firstMessage = messages.find((message) => message.role === 'user')?.text.trim();
  const mapSession = { title: firstMessage || 'This session', working, context };
  // The commands the conversation has run in the background, for the pill after the
  // agents pill and the popup of them it opens (see CommandsDialog), and the command whose
  // card its line in the conversation has opened (see CommandCard), which stays while the
  // card closes, so it fades out whole, and whether it's open.
  const commands = useMemo(() => BackgroundCommands.ofChat(shown, working ? steps : null), [shown, steps, working]);
  const commandsSummary = useMemo(() => BackgroundCommands.summary(commands), [commands]);
  const [commandsOpen, setCommandsOpen] = useState(false);
  const [commandCard, setCommandCard] = useState<{ id: string; open: boolean } | null>(null);
  const cardCommand = commandCard ? commands.find((command) => command.id === commandCard.id) : undefined;

  // The subagent that ran a command, by its name, when one did, rather than Claude.
  function startedBy(command: BackgroundCommandCall) {
    const parent = command.parent ? subagents.find((subagent) => subagent.call.id === command.parent) : undefined;
    return parent ? MapText.agentName(parent) : undefined;
  }

  function openCommand(id: string) {
    setCommandCard({ id, open: true });
  }

  function closeCommand() {
    setCommandCard((card) => card && { ...card, open: false });
  }

  // Said before the window paints, so the sidebar learns that an answer was an error in
  // the same frame as it learns that the run ended, and never shows the tab for a frame
  // with the green check of an answer that went well (see StatusMark).
  useLayoutEffect(() => {
    onFailedChange?.(failed);
  }, [failed]);

  // Whether Claude waits on you, said once the chat has taken up its runs (caughtUp), as
  // only then does it know, so a chat that starts over leaves the tab as it was until
  // then; and before the window paints, so the sidebar's mark changes in the same frame
  // as the card that asks you comes or goes.
  useLayoutEffect(() => {
    if (caughtUp) onAskingChange?.(asking);
  }, [asking, caughtUp]);

  // Whether the session is at work, as the sidebar shows it: Claude works on a run, or the
  // tab's claude has other work under way, such as a command or subagent that works on in
  // the background of an answer, as the user asked (see claudeBusy).
  const busy = working || claudeBusy;
  // Whether the session is at work, as the conversation is saved with it, so the app knows
  // it was closed on that work when it reopens, as the user asked of a session cut off
  // for a reason you didn't mean (see RestoredChats.opened): busy, once the chat has taken
  // up what Claude does (caughtUp), and until then as it was saved, so a chat that starts
  // over while Claude works doesn't save itself as idle meanwhile.
  const atWork = caughtUp ? busy : opening?.atWork === true;
  // Tells the sidebar when the session starts working by itself, when it stops, and when
  // Claude is done: once its answer has come and nothing is at work, unless the next
  // queued message, or the one that asks Claude to pick up a task, goes now (see below),
  // which keeps the session at work (see WorkReport).
  const workReport = WorkReport.useWorkReport({ busy, working, nextGoes: nextGoes || taskGoes, failed, messages }, onWorkingChange, onDone);

  // Shows the prompt, with when it was sent and the files attached to it, and asks claude
  // (see ask) in the permission mode picked for it, with the model and effort level picked
  // for it (pick), in a new run. The prompt keeps the run's ID (runId), so a chat that takes
  // the run up can tell what it asked. Each file is { name, size, path, preview }, as the
  // text box hands it over.
  function run(text: string, permissionMode: PermissionMode, files: SentFile[], pick: ModelPick) {
    const sentAt = Date.now();
    const id = crypto.randomUUID();
    setMessages((list) => [...list, { role: 'user', text, at: sentAt, files, runId: id }]);
    void ask(id, sentAt, text, permissionMode, files, pick);
  }

  // Sends a prompt in the conversation to the claude CLI (see ClaudeInput.main.ts), with
  // the files for Claude to read, in a new run with the ID id, from sentAt (a Date.now()
  // time), and tells the sidebar (onMessage, onWorkingChange). What comes of it comes as
  // run events (see below).
  async function ask(id: string, sentAt: number, text: string, permissionMode: PermissionMode, files: SentFile[], pick: ModelPick) {
    sentWith.current = { permissionMode, pick };
    runIdNow.current = id;
    setRunId(id);
    setSteps([]);
    setPermissions([]);
    setStopping(false);
    setWorkingSince(sentAt);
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
        cwd: cwd ?? null,
        formerFolders: formerFolders ?? [],
        hostId: host?.id ?? null,
      }),
    );
    // A run that couldn't start ends with what went wrong.
    if (started?.error && alive.current) {
      take(id, { id: `${id}:ask`, error: started.error, startedAt: sentAt, at: Date.now(), final: true });
    }
  }

  // Sends what you sent last again, which Claude couldn't start on as it wasn't signed in
  // on the chat's host (see MessageToResend), now that it is, as account when claude names
  // one. It goes as it did before, or in a chat that has reopened since, as the text box is
  // set. claude's session goes back to before it, so Claude gets it once. That takes another
  // claude, so while this one still has work in the background, which would end with it, the
  // session stays as it is.
  function sendAgain(account: string | undefined) {
    const message = MessageToResend.in(messagesNow.current);
    const sent = sentWith.current ?? sessionStore.kept(tabId, 'draft');
    if (!message || !sent || runIdNow.current !== null) return;
    const id = crypto.randomUUID();
    if (message.resumeAt !== undefined && !claudeBusy) claudeSession.rolledBack(message.resumeAt);
    setMessages((list) => MessageToResend.in(list)?.sentAgain(id, account) ?? list);
    void ask(id, Date.now(), message.text, sent.permissionMode, message.files, sent.pick);
  }

  // Once Claude is signed in on the chat's host, from here or from anywhere else in the
  // app, what you sent goes again by itself, as the card says, even while the tab is
  // hidden. In a chat that has reopened since you sent it, it would come out of nowhere, so
  // it goes once you ask instead (see SignInCard).
  HostSignIns.useOnSignedIn(host?.id, (account) => {
    if (messageToResend?.restored === false) sendAgain(account);
  });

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
      setPermissions([]);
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
    setRunId(null);
    setWorkingSince(null);
    // The sidebar learns the answer came once Claude is done (see above).
    workReport.answered(answer.at);
  }

  // What Claude waits on you to allow or deny in the run working now (list), which the
  // text box shows in its place. Each that's new is said through onPermission.
  function askFor(list: PermissionRequest[]) {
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
  function takeUp({ runId: id, finished, stopping: stopped, turnStartedAt, steps: taken, permissions: asked, answers }: RunToTakeUp) {
    runIdNow.current = id;
    for (const answer of answers) take(id, answer);
    if (finished) return;
    setRunId(id);
    setWorkingSince(turnStartedAt);
    setSteps(taken);
    askFor(asked ?? []);
    setStopping(Boolean(stopped));
    const lastSent = messagesNow.current.findLast((message) => message.role === 'user');
    onWorkingChange?.(true, lastSent?.at ?? turnStartedAt);
  }

  // A subagent or command of an earlier answer that works on in the background, as claude
  // says of it now (call). While it works, it's kept apart (background), so the
  // conversation, the map and the popup of commands show how it's doing without the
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
  RunEvents.useRunEvents(tabId, (event) => {
    if (event.type === 'step') {
      if (event.runId === runIdNow.current) setSteps((list) => withStep(list, event.step));
    } else if (event.type === 'permissions') {
      if (event.runId === runIdNow.current) askFor(event.permissions);
    } else if (event.type === 'answer') take(event.runId, event.answer);
    else if (event.type === 'run') takeUp(event);
    else if (event.type === 'background') updateBackgroundCall(event.call);
    else if (event.type === 'busy') setClaudeBusy(event.busy);
    else if (event.type === 'replayed') setCaughtUp(true);
    else if (event.type === 'artifact') takeReport(event.artifact);
  });

  // A commit, pull request or preview Claude reported (reported), taken into the chat's
  // artifacts.
  // A new one opens the side panel, unless you've closed it (see SidePanelOpening), and
  // lights up in it as it arrives (see ArtifactList).
  function takeReport(reported: ReportedArtifact) {
    const earlier = artifactsNow.current;
    setSidePanel((panel) => SidePanelOpening.withReport(panel, earlier, reported));
    setArtifacts((list) => ChatArtifacts.withReport(list, reported));
  }

  // claude's session ID is taken from an answer before the answer is added to the
  // messages, so what's handed over has the newest, and a fork's forkFrom goes once it's
  // there. Nothing is handed over until there's a conversation, or a skill installed,
  // and from then on each change is, even a rollback that leaves the conversation empty
  // (see rollBack), so the empty one is saved in its place. It goes with whether the
  // session is at work (atWork) and the queued messages, as they change, for when the app
  // reopens (see Chat).
  const handedOver = useRef(false);
  useEffect(() => {
    if (skills.length > 0) hadSkills.current = true;
    if (messages.length === 0 && !hadSkills.current && !handedOver.current) return;
    handedOver.current = true;
    onConversationChange?.({
      messages,
      ...claudeSession.saved(),
      context,
      ...(skills.length > 0 ? { skills } : {}),
      ...(artifacts.length > 0 ? { artifacts } : {}),
      ...(atWork ? { atWork } : {}),
      ...(queue.length > 0 ? { queue } : {}),
    });
  }, [messages, context, skills, artifacts, atWork, queue]);

  // The queue is kept as it changes, so a chat that starts over still has it (see above).
  useEffect(() => {
    sessionStore.keep(tabId, 'queue', queue);
  }, [queue]);

  // So is whether the side panel is open, from the first time it opens, and its tab,
  // from the first time you change it.
  useEffect(() => {
    if (sidePanel) sessionStore.keep(tabId, 'sidePanel', sidePanel);
  }, [sidePanel]);

  useEffect(() => {
    if (sidePanelTab) sessionStore.keep(tabId, 'sidePanelTab', sidePanelTab);
  }, [sidePanelTab]);

  function toggleSidePanel() {
    setSidePanel(SidePanelOpening.toggled);
  }

  // Once Claude stops working, the next queued message goes, unless you're editing it,
  // or Claude's latest answer was an error: then it waits for you, and the rest with it
  // (nextGoes). Messages released by a stop go together, as one (see releaseQueue).
  useEffect(() => {
    if (!caughtUp || working || !nextGoes) return;
    const going = QueueRelease.next(queue, editingId);
    setQueue(queue.slice(going.length));
    const { text, permissionMode, files, pick } = QueueRelease.joined(going);
    run(text, permissionMode, files, pick);
  }, [caughtUp, working, queue, editingId, failed]);

  // When no queued message goes, Claude is asked to pick up the session's task, if it's at
  // To do (see taskGoes), with the picks the text box has for the next message.
  useEffect(() => {
    if (!caughtUp || working || nextGoes || !taskGoes) return;
    const { permissionMode, pick } = NextMessagePicks.of(sessionStore.kept(tabId, 'draft'));
    onTaskPromptSent?.();
    run(taskPrompt, permissionMode, [], pick);
  }, [caughtUp, working, nextGoes, taskGoes]);

  // Releases the messages waiting in the queue, as stopping Claude does (see stop), and
  // again as the answer that says you stopped it comes, for those you queued meanwhile,
  // which also comes when you deny what Claude asks for (see take). As the user asked,
  // once Claude is done they go at once, as one message, rather than one per answer (see
  // QueueRelease). Those you queue after that go as usual.
  function releaseQueue() {
    setQueue(QueueRelease.released);
  }

  // Stops what Claude is working on, from the text box's Stop button, Escape or Ctrl+C
  // (see handleKeyDown), as Esc does in Claude Code: claude ends its turn and any command
  // it's running, and its answer says you stopped it (see ClaudeInput.main.ts). It keeps
  // the session, so your next message carries on the conversation. A message steered in
  // that Claude hadn't read yet is answered next, as in the Claude Code extension for VS
  // Code, and then the queue, which the stop releases, goes at once (see releaseQueue).
  // Until the answer comes, the button says Claude is stopping.
  async function stop() {
    const id = runIdNow.current;
    if (!id || stopping) return;
    setStopping(true);
    releaseQueue();
    const result = await BridgeRequest.result(() => window.claude.stop(id));
    // A run that had already ended has its answer on its way, which shows instead.
    if (result?.error && alive.current && runIdNow.current === id) setStopping(false);
  }

  // Escape stops Claude while it works, from anywhere in the chat, as in the Claude Code
  // extension for VS Code, and so does Ctrl+C with nothing selected, as in a terminal (see
  // StopKeys.isStopKey). Not a key that something in the chat has taken for itself
  // (defaultPrevented), such as an Escape that closes a menu, ends the edit of a queued
  // message or puts back a queued message you're dragging, or an Escape or Ctrl+C that
  // denies what Claude asks for (see PermissionPrompt), nor one that's still held down from
  // that (repeat). While you speak into the text box, such an Escape throws away what you're
  // saying instead, so it takes another to stop Claude.
  // Ctrl+Shift+B, or Cmd+Shift+B, opens and closes the side panel from anywhere in the chat
  // (see SidePanelShortcut).
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented) return;
    if (SidePanelShortcut.matches(event)) {
      event.preventDefault();
      toggleSidePanel();
      return;
    }
    if (event.repeat) return;
    if (event.key === 'Escape' && dictation.isOn()) {
      event.preventDefault();
      dictation.cancel();
      return;
    }
    if (!working || !StopKeys.isStopKey(event)) return;
    event.preventDefault();
    stop();
  }

  // A message from the text box: sent now, or queued while Claude works or while
  // messages wait their turn, or while the chat is still taking up its runs. Messages
  // that wait for it, after Claude's latest answer was an error (see nextGoes), don't
  // hold it back: it goes first. While Claude waits on your answer to the questions it
  // asks you, it answers them in your own words instead (see answerInOwnWords).
  function send(text: string, permissionMode: PermissionMode, files: SentFile[], pick: ModelPick) {
    const asked = questionRequests[0];
    const id = runIdNow.current;
    if (asked && id) {
      void answerInOwnWords(id, asked.id, { text, files, permissionMode, pick });
      return;
    }
    if (!caughtUp || working || (queue.length > 0 && !failed)) {
      setQueue((list) => [...list, { id: crypto.randomUUID(), text, files, permissionMode, pick }]);
      return;
    }
    run(text, permissionMode, files, pick);
  }

  // Answers the questions Claude asks you in its request with the ID requestId, in the run
  // with the ID id, with a message from the text box (message) in place of picking: what
  // you wrote, with the paths of the files you attached, for Claude to read, which claude
  // gives Claude as your reply (see QuestionsAnswer), and the conversation shows where
  // Claude asked (see QuestionStep). If claude no longer waits on them, as when you've
  // just stopped Claude, the message is queued, as any other sent while Claude works.
  async function answerInOwnWords(id: string, requestId: string, message: Omit<QueuedMessage, 'id'>) {
    const attached = message.files.map((file) => file.path);
    const reply = attached.length > 0 ? `${message.text}\n\nAttached files:\n${attached.join('\n')}` : message.text;
    const result = await BridgeRequest.result(() => window.claude.answerQuestions({ runId: id, requestId, reply }));
    if (result?.error && alive.current) setQueue((list) => [...list, { id: crypto.randomUUID(), ...message }]);
  }

  // A message steered into Claude's turn, from the queue or straight from the text box
  // (see QueuedMessages), with when it went (at): it leaves the queue and shows in the
  // conversation as one you sent, keeping its ID (steerId) for an earlier answer to go
  // above it while Claude hasn't taken it in.
  function addSteered({ id, text, files, at }: { id: string; text: string; files: SentFile[]; at: number }) {
    setQueue((list) => list.filter((queued) => queued.id !== id));
    setMessages((list) => [...list, { role: 'user', text, at, files, steerId: id }]);
    if (!SlashCommand.matches(text)) onMessage?.(text);
    onWorkingChange?.(true, at);
  }

  function saveEdit(text: string, files: SentFile[]) {
    setQueue((list) => list.map((message) => (message.id === editingId ? { ...message, text, files } : message)));
    setEditingId(null);
  }

  function deleteQueued(id: string) {
    setQueue((list) => list.filter((message) => message.id !== id));
    if (id === editingId) setEditingId(null);
  }

  function reorderQueue(ids: string[]) {
    setQueue((list) => ids.map((id) => list.find((message) => message.id === id)).filter((message) => message !== undefined));
  }

  // Forks the conversation at the reply at index, as its Fork button asks (see
  // MessageList): hands onFork a new conversation with the messages up to and including
  // the reply, whose session starts from this one's as it was at the reply (forkFrom; see
  // above), and resolves with what the page says of it, for the button to show. It takes
  // the context reading too when nothing has answered since the reply, as the reading is
  // then the reply's, and the skills installed in this session, which the fork has too.
  async function fork(index: number): Promise<ForkResult | undefined> {
    const reply = messages[index];
    if (!reply?.forkPoint || !onFork) return {};
    const answeredSince = messages.slice(index + 1).some((message) => message.role !== 'user');
    return onFork({
      messages: messages.slice(0, index + 1),
      sessionId: null,
      forkFrom: reply.forkPoint,
      context: answeredSince ? undefined : context,
      ...(skills.length > 0 ? { skills } : {}),
    });
  }

  // Asks for a rollback to before the exchange that ends with the answer at index, as its
  // Roll back button does (see Rollback.points): the confirmation opens, and asks the main
  // process what the rollback would do to the files, from claude's checkpoints in the
  // conversation's latest session. Not while Claude works, nor before the chat knows
  // whether it does (caughtUp). On a host, the files are left as they are, as the app
  // can't put them back there yet, and the confirmation says so.
  async function askRollback(index: number) {
    const point = Rollback.points(messages).get(index);
    if (!point || working || !caughtUp) return;
    const asked = rollbackAsks.newAsk();
    setRollback({ index, busy: false });
    const session = claudeSession.latest();
    let preview: RollbackPreview = { unavailable: 'the agent has no session to put them back from' };
    if (host) preview = { unavailable: `they're on ${host.name}, where the app can't put files back yet` };
    else if (session) {
      preview = await BridgeRequest.answer(
        () => window.claude.previewRollback({ sessionId: session, messageId: point.messageId, cwd: cwd ?? null }),
        (unavailable): RollbackPreview => ({ unavailable }),
      );
    }
    if (!alive.current || !rollbackAsks.isLatest(asked)) return;
    setRollback((now) => (now?.index === index ? { ...now, preview } : now));
  }

  // The rollback's confirmation closing, as you cancel it, unless it's under way.
  function closeRollback(open: boolean) {
    if (!open) setRollback((now) => (now?.busy ? now : null));
  }

  // Rolls the conversation back as you confirmed (see askRollback), once the main process
  // has done its part (see 'claude:rollback' in ClaudeInput.main.ts): the files go back
  // as they were, when the confirmation said they would; then the chat drops the exchange
  // and all after it, and its next message goes on from claude's session as it was at the
  // end of the answer before it (resumeAt), or starts a new conversation when there's
  // none. The context reading goes with the answer it was taken after. When the main
  // process couldn't, or Claude has started working since, nothing changes, and the
  // confirmation says why.
  async function rollBack() {
    const asked = rollback;
    if (!asked?.preview || asked.busy) return;
    const point = Rollback.points(messagesNow.current).get(asked.index);
    if (!point || working) {
      const error = working ? 'The agent is working. Stop it before rolling back.' : "This can't be rolled back any more.";
      setRollback({ ...asked, error });
      return;
    }
    setRollback({ ...asked, busy: true, error: undefined });
    const restoreFiles = Boolean(asked.preview.files?.length);
    const result = await BridgeRequest.result(() =>
      window.claude.rollback({ tabId, sessionId: claudeSession.latest(), messageId: point.messageId, cwd: cwd ?? null, restoreFiles }),
    );
    if (!alive.current) return;
    const { error } = result;
    if (error) {
      setRollback((now) => now && { ...now, busy: false, error });
      return;
    }
    claudeSession.rolledBack(point.resumeAt);
    setContext(undefined);
    setMessages((list) => list.slice(0, point.start));
    setRollback(null);
  }

  return (
    // Hidden, React keeps everything below but shows none of it, and pauses its
    // effects until it's shown again.
    <Activity mode={active ? 'visible' : 'hidden'}>
      {/* "user" turns the movement off when the system is set to reduce motion. */}
      <MotionConfig reducedMotion="user">
        {/* Fills the panel beside the sidebar (see CentrePanel), under the strip that
            says the host is offline, which runs across the whole panel, with the side
            panel at its right (ChatSidePanel). The conversation and the text box sit in a
            column that stays where it is in the window as the panels beside the chat
            change (see ColumnArea.ref), and comes no closer than 16px to the chat's left
            edge, or 44px to its right. As the user asked, that keeps room at the right
            for the conversation's scrollbar (see TurnMinimap), 24px wide, 4px in from
            the edge and 16px clear of the text, so when the side panel narrows the chat,
            the column narrows and the scrollbar stays. */}
        <div onKeyDown={handleKeyDown} className="flex h-full flex-col bg-background">
          {host && hostStatus !== 'connected' && (
            <HostOfflineBanner host={host} status={hostStatus} saved={started} onRetry={() => hostStatuses.retry(host.id)} />
          )}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            <div ref={ColumnArea.ref} className="flex min-h-0 min-w-0 flex-1 flex-col pr-11 pl-4">
              {/* The conversation starts 44px down, under the side panel's button in the
                  top right corner, and a strip that keeps your last message in view. */}
              {started && (
                <Profiler id={`conversation:${tabId}`} onRender={recordRender}>
                  <MessageList
                    messages={shown}
                    workingSince={workingSince}
                    steps={steps}
                    questions={questionRequests}
                    runId={runId}
                    cwd={cwd}
                    signInHost={signInHost}
                    onRollback={askRollback}
                    onFork={fork}
                    onOpenCommand={openCommand}
                    onSendAgain={messageToResend ? sendAgain : undefined}
                  />
                </Profiler>
              )}
              {/* Centred until the first message, then docked at the bottom, 12px above the
                  panel's edge, in the panel's column (centre-column), which stays put as the
                  panels beside it change. The move is a layout animation, and the box widens
                  in the column over the same half second on an ease-out curve. */}
              <motion.div
                layout="position"
                transition={{ layout: SETTLE }}
                className={`centre-column ${started ? 'pb-3' : 'my-auto'}`}
              >
                <div
                  className={[
                    'mx-auto transition-[max-width] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
                    started ? 'max-w-3xl' : 'max-w-2xl',
                  ].join(' ')}
                >
                  <Profiler id={`text-box:${tabId}`} onRender={recordRender}>
                    <TextBox
                      tabId={tabId}
                      folder={cwd}
                      skills={skills}
                      placeholder={
                        questionRequests.length > 0 ? 'Or answer in your own words' : started ? 'Message the agent' : 'Explain how this project is structured'
                      }
                      unavailable={hostUnavailable}
                      working={working}
                      stopping={stopping}
                      runId={runId}
                      queue={queue}
                      editing={queue.find((message) => message.id === editingId) ?? null}
                      permissions={permissionRequests}
                      signingIn={signInHost !== undefined}
                      dictation={dictation}
                      context={context}
                      agents={agents}
                      onOpenAgentMap={() => setMapOpen(true)}
                      commands={commandsSummary}
                      onOpenCommands={() => setCommandsOpen(true)}
                      onSend={send}
                      onStop={stop}
                      onSteered={addSteered}
                      onEditQueued={setEditingId}
                      onDeleteQueued={deleteQueued}
                      onReorderQueue={reorderQueue}
                      onSaveEdit={saveEdit}
                      onCancelEdit={() => setEditingId(null)}
                      onSkillsChange={setSkills}
                      onOpenSkills={() => onOpenSkills?.()}
                      onOpenUsage={() => onOpenUsage?.()}
                    />
                  </Profiler>
                </div>
              </motion.div>
            </div>
            <ChatSidePanel
              tabId={tabId}
              open={SidePanelOpening.isOpen(sidePanel)}
              active={active}
              tab={sidePanelTab ?? 'artifacts'}
              artifacts={artifacts}
              cwd={cwd}
              host={host}
              onToggle={toggleSidePanel}
              onTabChange={setSidePanelTab}
            />
          </div>
        </div>
        {/* Outside the chat's keys, so Escape in the map only closes it, and doesn't
            stop Claude too. A hidden chat hides its map, its popup of commands and a
            command's card, and a rollback's confirmation. */}
        <AgentMap
          open={mapOpen && active}
          onOpenChange={setMapOpen}
          subagents={subagents}
          session={mapSession}
          runId={runId}
          renderText={(step) => renderStepText(step, cwd)}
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
          open={rollback !== null && active}
          onOpenChange={closeRollback}
          preview={rollback?.preview}
          busy={rollback?.busy ?? false}
          error={rollback?.error}
          onConfirm={rollBack}
        />
      </MotionConfig>
    </Activity>
  );
}
