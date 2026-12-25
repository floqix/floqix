// Runs in the main process (see the top of main.ts): the claude that a tab's chat works
// with (see ClaudeInput.main.ts, beside lib/) from one message to the next, as the Claude
// Code extension for VS Code keeps one for each conversation: it takes each message the
// chat sends in turn (see ask), and keeps all it holds of the session between them, such
// as what you've allowed for it, the tools and MCP servers it has loaded, and the commands
// and subagents it runs in the background. It works in the session's folder (cwd: its
// project's folder, or a fork's own worktree; or when it has none the folder the app was
// started from), on the session sessionId, or a new one forked from forkFrom, or else a
// new conversation (see ClaudeSession.args in claudeSession.main.ts), in the given
// permission mode at first. sender is the page that asked. TabClaude.start starts one for
// a tab's chat, and TabClaude.of finds the one it works with.
//
// It's closed once it has waited IDLE_MS for a message while it runs nothing in the
// background, to free the memory it holds, and it ends when it fails, and when its tab
// is deleted (see end). The chat's next message then starts another, which goes on in
// the same session, with the rules and folders you've allowed for it (see grants
// below), as that claude knows nothing of what this one was allowed.
//
// What comes of each run goes to the page as it comes (see ClaudeRuns.tell):
// - { type: 'step', runId, step } for each step Claude takes, as it takes it, and again
//   each time it changes, such as when a tool call's result comes.
// - { type: 'permissions', runId, permissions } each time what Claude waits on you to
//   allow or deny changes (see Asking you below).
// - { type: 'answer', runId, answer } for each answer: { reply, ... } or { error, ... },
//   or { stopped: true, ... } when you stopped Claude before it answered (see interrupt
//   below), with sessionId, context, how full the conversation is (see contextOf in
//   ContextMeter.main.ts), usage, how much of your plan is used, as claude last reported
//   it (see UsageLimits.reading), title, the session's name when claude gave one, steps,
//   what Claude did on the way (see claudeSteps.main.ts), and forkPoint, where the
//   conversation can be forked at it, when there is one (see ForkPoints in
//   forkPoints.main.ts); and id, the answer's ID, startedAt and at, when claude
//   started on it and when it came, and final, whether the run ends with it.
// - { type: 'run', runId, ... } as claude starts a turn by itself, as it does when a
//   command or subagent it runs in the background ends while it waits for a message:
//   the turn is a run of its own, which the chat takes up as it does a run replayed to
//   it (see adopt, and 'claude:replay-runs' in ClaudeInput.main.ts). A message the chat
//   sends meanwhile waits for it, and the chat takes up its run once claude starts on it.
//   A run of its own also says when claude ends by itself between runs while work goes on
//   in the background, which ends with it (see cutOff).
// - { type: 'background', call } for a subagent in the background of an answer already
//   given, which works on after it, as claude says of it (see ClaudeSteps in
//   claudeSteps.main.ts), whether or not claude works on a turn then. When claude ends,
//   each still at work has ended with it, and is told as stopped.
// - { type: 'artifact', artifact } for each thing Claude reports it made, such as a
//   commit, through the app's own MCP server (see AppMcpServer in appMcpServer.main.ts),
//   with when, which is kept for a chat that starts over too (see ReportedArtifacts in
//   reportedArtifacts.main.ts).
//
// Until it answers, more messages can be steered into a run (see steerClaude in
// ClaudeInput.main.ts). claude takes one in while it works, at its next step, and answers
// it with the rest. One that comes as claude is already writing its answer gets an answer
// of its own right after: then the earlier answer isn't final, and also has untaken, the
// IDs of the messages it came before, and the run goes on. The run ends with the answer
// that comes once claude has taken in every message and told Claude of every task that
// ended in the background (see Going straight on, below), or when it's ended (see end),
// or with the first answer when claude couldn't start a turn at all.
//
// Going straight on: a command or subagent claude runs in the background that ends while
// Claude answers, too late for claude to tell Claude of it in that answer, as when it
// ends while claude waits on a request to the model that then fails, has claude start a
// turn by itself the moment that answer is done, to tell Claude of it (see
// BackgroundTaskTracker in backgroundTaskTracker.main.ts). That turn is part of the run:
// the answer isn't final, and the run goes on, so the page shows Claude still at work rather
// than done, waiting on you, and then at work again, which would mark its tab unread and
// tell you twice. The answer waits until claude starts that turn, so that if claude
// starts none after all, the run still ends with it, as it came.
//
// While claude works, you can stop what it's answering (see interrupt below), as Esc
// stops it in Claude Code: claude ends its turn, and the turn's answer is a stopped one,
// which keeps the session, so the conversation goes on from there. A message steered in
// that claude hasn't taken in yet is answered next, as in the Claude Code extension for
// VS Code: the stopped answer then isn't final, and the run goes on.
//
// Asking you: where Claude Code would ask you before Claude acts, such as for an edit
// that an ask rule in the project's settings holds, claude asks the app, and Claude
// waits (see claudePermissions.main.ts). The run keeps what it waits on (permissions),
// tells the page each time that changes, and gives claude your answer as the page sends
// it (see 'claude:answer-permission' in ClaudeInput.main.ts). Denying stops Claude there,
// as No does in Claude Code, so the turn's answer is a stopped one. What you've allowed
// for the rest of the tab's session (see grants below) isn't put to you again: claude
// allows what it was told to for the session, the app answers a call you allowed itself,
// and a claude started later starts with the rules and folders you've allowed.
//
// claude streams what it does as one JSON message per line (stream-json), read as it
// comes rather than kept, as a turn that reads big files prints a lot: each turn's first
// message names the model, it reports the usage limit along the way, and it ends each
// answer with a result. It echoes each message it takes in (--replay-user-messages),
// which is how the run knows what it has taken. It gives the session's name when
// /rename sets one, and again at the start of each later turn; title is the last it gave.
// Asked first for each run (ModelSettings.REQUEST, in modelSettings.main.ts), it says the
// model and effort level it works with, which go to the page as a 'claude:settings'
// event, so it shows them as they are.
//
// A chat whose session is on a host works with a claude there (HostClaudeCli), through the
// app's connection to the host (host), which runs as one here does, but for what needs
// the local machine's files: it starts without the app's plugin, the skills installed in
// the session and the folders of the attached files, and isn't asked to link the files it
// names, which the chat can't open (see args); and isn't asked for the model it works
// with, as the text box shows the local machine's (see begin). When it says it isn't signed
// in, its answer is marked (signIn), for the chat to sign it in there (see problemIn). It
// reads its sign-in afresh for each message, so the same claude answers the next one after
// that.
//
// A claude at work on a host runs on when the app quits, as the host server keeps it
// running, so as the user asked, its session isn't cut off. While it's at work, the app
// keeps a record of it (see keepRecord and HostClaudeRecord), and as the app opens again,
// it takes each up (see takeUp): the host server sends all that claude has printed since it
// started, which is read again only for what it says of claude (see readAgain) up to where
// the app had got, and from there on as it always is. One with nothing to do ends as the app
// quits, and the chat's next message starts another.
import crypto from 'node:crypto';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { app, type WebContents } from 'electron';
import type { AnswerContent, Artifact, ForkPoint, ModelPick, PermissionDecision, PermissionMode, PermissionRequest, Step, TaskOutput } from '../../../../lib/bridge.ts';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { AppMcpServer } from '../../../../lib/app-mcp-server/appMcpServer.main.ts';
import { AppPlugin } from '../../../../lib/appPlugin.main.ts';
import type { ClaudeCli } from '../../../../lib/claudeCli.main.ts';
import { HostClaudeCli } from '../../../../lib/host-claude-cli/hostClaudeCli.main.ts';
import type { HostConnection } from '../../../../lib/host-connection/hostConnection.main.ts';
import { HostSignIns } from '../../../../lib/host-sign-ins/hostSignIns.main.ts';
import { MockHosts } from '../../../../lib/mockHosts.main.ts';
import { SessionStore } from '../../../../lib/sessionStore.main.ts';
import { SessionTask } from '../../../../lib/sessionTask.main.ts';
import { SkillSyncs } from '../../../../lib/skill-syncs/skillSyncs.main.ts';
import { SyncTargets } from '../../../../lib/syncTargets.ts';
import { Attachments, type MessageContent } from '../attachments/attachments.main.ts';
import { ClaudePermissions } from '../../claudePermissions.main.ts';
import { ClaudeSession } from '../../claudeSession.main.ts';
import { ClaudeSteps } from '../../claudeSteps.main.ts';
import { ForkPoints } from './forkPoints.main.ts';
import { ModelSettings } from '../../modelSettings.main.ts';
import { FileLinks } from '../../components/message-list/components/reply-markdown/fileLinks.main.ts';
import { contextOf } from '../../components/text-box/components/context-meter/ContextMeter.main.ts';
import type { QuestionsReply } from '../askedQuestions.main.ts';
import { ClaudeRuns } from '../claudeRuns.main.ts';
import { CommandOutput } from '../commandOutput.main.ts';
import { ControlRequests } from '../controlRequests.main.ts';
import { JsonLines } from '../../../../lib/jsonLines.main.ts';
import { MockClaudeCli } from './mock-claude-cli/mockClaudeCli.main.ts';
import { ModelPicks } from '../modelPicks.main.ts';
import { ModelReplies } from '../modelReplies.main.ts';
import { RealClaudeCli } from './realClaudeCli.main.ts';
import { HostClaudeRecords } from '../hostClaudeRecords.main.ts';
import { ReportedArtifacts } from '../reportedArtifacts.main.ts';
import { SessionSkills } from '../session-skills/sessionSkills.main.ts';
import { SignedOutNotice } from './signedOutNotice.main.ts';
import { BackgroundTaskTracker } from './backgroundTaskTracker.main.ts';
import { UsageLimits } from './usageLimits.main.ts';
import type { ControlResponse } from '../interfaces/ControlResponse.main.ts';
import type { HostClaudeRecord } from '../interfaces/HostClaudeRecord.main.ts';
import type { RateLimitInfo } from '../interfaces/RateLimitInfo.main.ts';
import type { Run } from '../interfaces/Run.main.ts';
import type { StreamMessage } from '../interfaces/StreamMessage.main.ts';
import type { ToolPermissionAsk } from '../interfaces/ToolPermissionAsk.main.ts';

// A run waiting its turn (see ask): the page that asked for it (from), its ID, the run,
// and its message (content), the permission mode it goes in (wanted), and the model and
// effort level it goes with (pick).
type WaitingRun = { from: WebContents; id: string; run: Run; content: MessageContent; wanted: PermissionMode; pick: ModelPick };

export class TabClaude {
  // How long a run waits, after an earlier answer, for claude to start on the messages it
  // hasn't taken in, or to tell Claude that a task in the background ended (see the top
  // of this file). It starts at once when it does.
  private static readonly STALL_MS = 15_000;

  // How long a chat's claude waits for the chat's next message before it's closed, to free
  // the memory it holds, a few hundred MB: half an hour. One that still runs a command or
  // subagent in the background is kept until it has none (see rest).
  private static readonly IDLE_MS = 30 * 60_000;

  // How often the end of what each command in the background has printed is read, for the
  // line under its step: often enough to follow a build or a server as it goes.
  private static readonly OUTPUT_MS = 2000;

  // How long changes to a claude at work on a host may wait before its record is written
  // (see keepRecord), as claude can print many messages a second.
  private static readonly RECORD_MS = 1000;

  // The most of what claude says on stderr that's kept, its last, for an error when it
  // ends: it can run for hours.
  private static readonly MAX_STDERR = 16 * 1024;

  // How long exit waits for claude to exit once it's ended: a moment, once it has stopped
  // what it runs in the background.
  private static readonly EXIT_MS = 10_000;

  // What the chat is told when claude ends by itself between runs while work goes on in
  // the background (see cutOff), after why it ended.
  private static readonly CUT_OFF = 'Claude still had work running in the background, which stopped with it.';

  // What the chat is told of a message that goes in Bypass Permissions, which claude
  // doesn't allow as root, on a host where it runs as root.
  private static readonly NO_BYPASS_AS_ROOT = "Claude Code doesn't allow Bypass Permissions as root, which it runs as on this host. Pick another permission mode, then send the message again.";

  // --mock-claude has each chat work with a mock claude that calls no model
  // (MockClaudeCli, in mockClaudeCli.main.ts) in place of the claude that's installed, so
  // the chat can be tried and checked at no cost: it answers every message with the same
  // fixed messages, at the pace claude printed them. Only the chat's claude is mocked:
  // the models the text box offers to pick from, and a rollback, still ask the claude
  // that's installed (see modelSettings.main.ts and rewindFiles.main.ts).
  private static readonly MOCK_CLAUDE = app.commandLine.hasSwitch('mock-claude');

  // --mock-claude=<file> has the mock answer with the turns in file instead, a turn for
  // each message, and give what the commands in them printed (see
  // MockClaudeCli.scriptFrom), as the e2e tests give it, to have Claude ask before an
  // edit, start subagents or run a command in the background. A file it can't read leaves
  // it answering as without one, and says why.
  private static readonly MOCK_SCRIPT = TabClaude.mockScript();

  // The claude each tab's chat works with, by the tab's ID, while it's there.
  private static readonly claudes = new Map<number, TabClaude>();

  // Whether the app is quitting, which ends every chat's claude with it (see gone), but for
  // those at work on hosts (see leave).
  private static quitting = false;

  // Ahead of the connections to the hosts, which end the claudes there that don't outlive
  // the app (see HostConnections.quit).
  static {
    app.prependListener('before-quit', () => {
      if (TabClaude.quitting) return;
      TabClaude.quitting = true;
      for (const claude of TabClaude.claudes.values()) claude.leave();
    });
    SkillSyncs.onSynced((hostId, folder) => {
      for (const claude of TabClaude.claudes.values()) claude.reloadSyncedSkills(hostId, folder);
    });
  }

  // The records of the claudes at work on hosts, read the first time they're needed, once
  // the app's data folder is known (see records), and whether those that the app left
  // running when it last quit have been taken up.
  private static keptRecords: HostClaudeRecords | undefined;
  private static tookUp = false;

  // What you've allowed for the rest of each tab's session, by the tab's ID (see
  // ClaudePermissions in claudePermissions.main.ts): it holds for the tab's chat until the
  // tab is deleted or the app quits, beyond the claude the chat works with now, which
  // forgets what its session was allowed when it ends.
  private static readonly grants = new Map<number, ClaudePermissions>();

  private readonly tabId: number;
  private readonly cwd: string | undefined;
  // The connection to the host the session is on, for a chat on a host (see the top of
  // this file).
  private readonly host: HostConnection | undefined;
  // What you've allowed for the tab's session (see grants above).
  private readonly tabGrants: ClaudePermissions;
  // The app's own MCP server, which this claude starts with (see args).
  private readonly appServer: AppMcpServer;
  // The claude that's installed, the one on the session's host, or the mock (see
  // MOCK_CLAUDE above).
  private readonly cli: ClaudeCli;
  // The control requests the app makes of it, and what's done with claude's answer to
  // each.
  private readonly requests: ControlRequests;
  // Where a turn claude starts by itself is kept as a run of its own (see adopt), as the
  // chat keeps the runs it asks for.
  private readonly keepRun: (runId: string, run: Run) => void;
  // The page the chat is in, which what comes of claude's runs goes to: the one that
  // asked last.
  private page: WebContents;
  // The session claude works in, and its permission mode as claude names it (see
  // claudeMode), as it last said.
  private session: string | undefined;
  private mode: string;
  // The model and effort level claude works with, as picked for the chat's messages, each
  // null while it's left to Claude Code's settings (see switchPick).
  private pick: ModelPick;
  private model: string | undefined;
  // claude's last report of how much of your plan is used, and when it came (a
  // Date.now() time).
  private rateLimit: RateLimitInfo | undefined;
  private rateLimitAt = 0;
  private title: string | undefined;
  private readonly steps = new ClaudeSteps((call) => ClaudeRuns.tell(this.page, this.tabId, { type: 'background', call }));
  private readonly forkPoints = new ForkPoints();
  private readonly backgroundTasks = new BackgroundTaskTracker();
  // What claude prints on stdout: stream-json, with the fields StreamMessage names.
  private readonly printed = new JsonLines<StreamMessage>();
  private stderr = '';
  // The IDs of the messages written to claude that it hasn't taken in yet.
  private readonly untaken = new Set<string>();
  // Whether claude has started a turn. One that couldn't start any, such as in a
  // session to resume or fork that isn't there any more, prints a result before it has
  // taken in a message, and then exits without taking in the rest.
  private started = false;
  // Whether claude is ending, as asked (see close) or by itself, and whether it has.
  private ending = false;
  private exited = false;
  // After an earlier answer, claude starts a turn for the messages it hasn't taken in, or
  // to tell Claude that a task in the background ended, at once; if it doesn't within
  // STALL_MS, the run ends rather than waiting.
  private stall: NodeJS.Timeout | undefined;
  // The answer that ended claude's last turn, and when it came, while it waits for the
  // turn claude goes straight on to, to tell Claude that a task in the background ended
  // (see hold and release).
  private held: { answer: AnswerContent; at: number } | undefined;
  // Closes claude once it has waited IDLE_MS for a message (see rest).
  private idle: NodeJS.Timeout | undefined;
  // Whether the page was last told that claude has work under way (see tellBusy).
  private toldBusy = false;
  // What claude waits on you to allow or deny, by its ID for each request, the oldest
  // first: the request as claude made it (ask), which the answer goes by, and as the
  // chat shows it (request; see claudePermissions.main.ts).
  private readonly asked = new Map<string, { ask: ToolPermissionAsk; request: PermissionRequest }>();
  // The run claude works on now, and the runs waiting their turn, the next first (see
  // ask): one the chat asks for while claude works on a turn it started by itself.
  private current: { id: string; run: Run } | null = null;
  private readonly waiting: WaitingRun[] = [];
  // The run claude is about to start on, until it has its message (see begin).
  private starting: WaitingRun | undefined;
  // The record of a claude that was left running when the app last quit, until the app has
  // read again what it had read of it then (see takeUp).
  private catchingUp: HostClaudeRecord | undefined;
  // Whether the project's synced skills changed meanwhile (see reloadSyncedSkills).
  private skillsChanged = false;
  // Writes claude's record once RECORD_MS has passed since it changed (see keepRecord).
  private recording: NodeJS.Timeout | undefined;
  // The task IDs of the commands in the background whose output is being read, and what
  // reads each's every OUTPUT_MS while it runs (see readOutputs).
  private readonly reading = new Set<string>();
  private readonly outputs: NodeJS.Timeout;
  // Settles closed once claude has exited.
  private readonly whenClosed = Promise.withResolvers<void>();

  // Resolves once claude has exited, or failed to start: Node closes it either way.
  readonly closed = this.whenClosed.promise;

  private constructor(
    tabId: number,
    sender: WebContents,
    cwd: string | undefined,
    host: HostConnection | undefined,
    permissionMode: PermissionMode,
    pick: ModelPick,
    sessionId: string | null,
    forkFrom: ForkPoint | null,
    keepRun: (runId: string, run: Run) => void,
    left?: HostClaudeRecord,
  ) {
    this.tabId = tabId;
    this.cwd = cwd;
    this.host = host;
    this.keepRun = keepRun;
    this.tabGrants = TabClaude.grantsOf(tabId);
    this.appServer = new AppMcpServer(this.reportArtifact, {
      task: SessionTask.of(tabId, SessionStore.savedTabs, SessionStore.setTaskStatus),
      onHost: this.onHost(),
    });
    this.cli = left && host ? HostClaudeCli.takeUp(host, left.progress) : this.startCli(this.args(permissionMode, pick, sessionId, forkFrom));
    this.requests = new ControlRequests(this.cli);
    this.page = sender;
    this.session = sessionId ?? undefined;
    this.mode = left?.mode ?? TabClaude.claudeMode(permissionMode);
    this.pick = pick;
    this.outputs = setInterval(this.readOutputs, TabClaude.OUTPUT_MS);
    if (left) this.takeUpRecord(left);
    this.listen();
    if (host && cwd !== undefined) SkillSyncs.check(host.host.id, cwd);
  }

  // Starts a claude for the chat of the tab with the ID tabId (see the top of this file),
  // in the folder cwd, on the host the connection host reaches when the session is on
  // one, with the model and effort level picked (pick), which the chat then works with,
  // in place of any it worked with before. keepRun keeps a turn it starts by itself as a
  // run of its own (see adopt).
  static start(
    tabId: number,
    sender: WebContents,
    cwd: string | undefined,
    host: HostConnection | undefined,
    permissionMode: PermissionMode,
    pick: ModelPick,
    sessionId: string | null,
    forkFrom: ForkPoint | null,
    keepRun: (runId: string, run: Run) => void,
  ) {
    const claude = new TabClaude(tabId, sender, cwd, host, permissionMode, pick, sessionId, forkFrom, keepRun);
    TabClaude.claudes.set(tabId, claude);
    return claude;
  }

  // Takes up each claude that the app left at work on a host when it last quit (see the top
  // of this file), for the chats in the page sender, the first time the page asks what runs.
  // hostOf gives the connection to a host by its ID, and keepRun keeps each run as the
  // chat's own. One whose tab or host has gone is forgotten, and the connection to its host,
  // if there is one, ends it (see HostConnection.sweep).
  static takeUpLeft(sender: WebContents, hostOf: (hostId: number) => HostConnection | undefined, keepRun: (runId: string, run: Run) => void) {
    if (TabClaude.tookUp) return;
    TabClaude.tookUp = true;
    const tabs = new Set(SessionStore.savedTabs()?.tabs.map((tab) => tab.id));
    for (const record of TabClaude.records().all()) {
      const host = hostOf(record.hostId);
      if (host && tabs.has(record.tabId)) TabClaude.takeUp(record, sender, host, keepRun);
      else TabClaude.records().forget(record.tabId);
    }
  }

  // Takes up the claude that record tells of, on the host the connection host reaches.
  private static takeUp(record: HostClaudeRecord, sender: WebContents, host: HostConnection, keepRun: (runId: string, run: Run) => void) {
    const { tabId, cwd, pick, session, grants } = record;
    TabClaude.grants.set(tabId, new ClaudePermissions(grants));
    TabClaude.claudes.set(tabId, new TabClaude(tabId, sender, cwd, host, 'manual', pick, session ?? null, null, keepRun, record));
  }

  private static records() {
    TabClaude.keptRecords ??= new HostClaudeRecords(app.getPath('userData'));
    return TabClaude.keptRecords;
  }

  // The IDs of the tabs whose chat's claude has work under way (see busy).
  static busyTabs() {
    return [...TabClaude.claudes].filter(([, claude]) => claude.busy()).map(([tabId]) => tabId);
  }

  // The claude the chat of the tab with the ID tabId works with, while it has one.
  static of(tabId: number) {
    return TabClaude.claudes.get(tabId);
  }

  // The folder the app keeps in its data folder for the chat of the tab with the ID
  // tabId, which the skills installed in the chat's session are linked into for its
  // claude to load (see SessionSkills in sessionSkills.main.ts).
  static skillsFolderOf(tabId: number) {
    return path.join(app.getPath('userData'), 'chat-skills', String(tabId));
  }

  // Forgets what you've allowed for the session of the tab with the ID tabId (see grants
  // above), as when the tab is deleted.
  static forgetGrants(tabId: number) {
    TabClaude.grants.delete(tabId);
  }

  // The grants of the tab with the ID tabId, kept from the first.
  private static grantsOf(tabId: number) {
    let tabGrants = TabClaude.grants.get(tabId);
    if (!tabGrants) {
      tabGrants = new ClaudePermissions();
      TabClaude.grants.set(tabId, tabGrants);
    }
    return tabGrants;
  }

  // The turns that the mock claude answers with, from the file --mock-claude names
  // (see MOCK_SCRIPT), or undefined when it names none or the file can't be read.
  private static mockScript() {
    const file = app.commandLine.getSwitchValue('mock-claude');
    if (!file) return undefined;
    try {
      return MockClaudeCli.scriptFrom(file);
    } catch (error) {
      console.error(`Not answering with the turns in ${file}: ${error instanceof Error ? error.message : error}`);
      return undefined;
    }
  }

  // A message for claude to read on stdin, as a line of stream-json: its content is its
  // text, or its images and text (see Attachments.messageContent in attachments.main.ts).
  // id lets claude's echo of the message (--replay-user-messages) say when it has taken
  // it in.
  private static messageLine(id: string, content: MessageContent) {
    const message = { type: 'user', uuid: id, session_id: '', parent_tool_use_id: null, message: { role: 'user', content } };
    return `${JSON.stringify(message)}\n`;
  }

  // A permission mode as claude names it once it runs, which calls Manual 'default'.
  private static claudeMode(mode: PermissionMode) {
    return mode === 'manual' ? 'default' : mode;
  }

  // The steps so far with step, which claude sent as it took it or as it changed, in the
  // place of the one with its ID, or added at the end.
  private static withStep(steps: Step[], step: Step) {
    const index = steps.findIndex((each) => each.id === step.id);
    return index < 0 ? [...steps, step] : steps.with(index, step);
  }

  // Whether a message of claude's (message) is of a turn, which claude only prints while
  // it works on one: its start, one of Claude's messages, or a call that waits on you.
  private static ofTurn(message: StreamMessage) {
    return (
      (message.type === 'system' && message.subtype === 'init') ||
      message.type === 'assistant' ||
      (message.type === 'control_request' && message.request?.subtype === 'can_use_tool')
    );
  }

  // Whether it can take the chat's next message, in the session wanted and the folder
  // folder, on the host the connection host reaches or on the local machine: it's still
  // there, and works in that session and folder, there.
  takes(wanted: string | null, folder: string | undefined, host: HostConnection | undefined) {
    return !this.ending && folder === this.cwd && host === this.host && wanted !== null && wanted === this.session;
  }

  // Whether it runs on a host, which can't read files on the local machine.
  onHost() {
    return this.host !== undefined;
  }

  // The ID of the process claude runs in on the local machine, or undefined while it has
  // none there (see ClaudeCli).
  pid() {
    return this.cli.pid();
  }

  // Has claude answer a message (content) in the run with the ID runId (run), in the
  // permission mode it goes in (wanted), with the model and effort level it goes with
  // (pick): now, while claude works on nothing, or else once it has done with the runs
  // before it. from is the page that asked, which the run's events go to. Stopping one that
  // waits drops it before claude has it.
  ask(from: WebContents, runId: string, run: Run, content: MessageContent, wanted: PermissionMode, pick: ModelPick) {
    if (!this.current && this.waiting.length === 0 && !this.catchingUp) {
      void this.begin(from, runId, run, content, wanted, pick, false);
      return;
    }
    const entry: WaitingRun = { from, id: runId, run, content, wanted, pick };
    this.waiting.push(entry);
    run.interrupt = () => this.drop(entry);
    this.keepRecord();
  }

  // Whether claude has work under way for the chat: a turn; a command or subagent it runs
  // in the background, until it says it has ended, such as a build Claude left running as
  // it answered; or the end of a task in the background that it has still to tell Claude
  // of, which it starts a turn for at once (see BackgroundTaskTracker). The page counts the
  // tab as at work until none is left (see 'busy' in RunEvent), so, as the user asked, a
  // tab isn't done while anything works on in the background, nor done and then at work
  // again as Claude starts on what came of it.
  busy() {
    return this.current !== null || this.catchingUp !== undefined || this.backgroundTasks.running() || this.steps.anyInBackground() || this.backgroundTasks.pending();
  }

  // The subagents and commands it runs in the background of answers it has given, each
  // as claude last said of it (see ClaudeSteps in claudeSteps.main.ts), for a chat that
  // starts over.
  inBackground() {
    return this.steps.inBackground();
  }

  // Asks claude for the end of what the command with the task ID taskId has printed, and
  // resolves with it, or with why claude couldn't say, such as when it has ended. claude
  // reads it without asking the model.
  taskOutput(taskId: string): Promise<TaskOutput> {
    if (this.ending) return Promise.resolve({ error: 'The Claude Code process that ran the command has exited.' });
    return new Promise((resolve) => {
      this.requests.ask('output', { subtype: 'get_task_output', task_id: taskId }, (response) => resolve(CommandOutput.of(response)));
    });
  }

  // Stops one of its subagents or commands, by its task's ID (taskId), as Stop agent does
  // in the Claude Code extension for VS Code, which asks claude the same way. What claude
  // does comes as the task's own messages, so its answer goes unread.
  stopTask(taskId: string) {
    if (!this.ending) this.requests.send({ subtype: 'stop_task', task_id: taskId });
  }

  // Has claude, as it runs, load the skills installed in the chat's session again, from
  // their links, and gives it their folders (folders) to read, in place of those it had
  // (see SessionSkills in sessionSkills.main.ts). A claude on a host can't read them, as
  // they're on the local machine.
  reloadSkills(folders: string[]) {
    if (this.ending || this.host) return;
    for (const request of SessionSkills.requests(folders)) this.requests.send(request);
  }

  // Has claude, as it runs, load its skills again, when it works in the project in folder
  // on the host with the ID hostId, whose synced skills have changed (see SkillSyncs).
  private reloadSyncedSkills(hostId: number, folder: string) {
    if (this.ending || this.host?.host.id !== hostId || this.cwd === undefined || SyncTargets.projectFolder(this.cwd) !== folder) return;
    // One the app is still taking up again gets it once it has (see caughtUp).
    if (this.catchingUp) this.skillsChanged = true;
    else this.requests.send({ subtype: 'reload_skills' });
  }

  // Ends it for good, as deleting its tab does: claude stops its turn and any command
  // it's running, drops the messages it hasn't started on, and exits as stdin closes.
  // What it was answering goes unanswered, as do the runs waiting for it.
  end() {
    if (this.ending) return;
    this.stopTurn(true);
    for (const each of this.waiting.splice(0)) ClaudeRuns.deliver(each.from, each.id, each.run, { stopped: true }, true);
    this.close();
    this.finishRun({ stopped: true, title: this.title, steps: this.steps.take() });
  }

  // Ends it (see end), as a rollback does before it puts anything back, and resolves with
  // whether claude has exited within EXIT_MS.
  async exit() {
    this.end();
    return Promise.race([this.closed.then(() => true), sleep(TabClaude.EXIT_MS, false)]);
  }

  // The arguments claude starts with. stream-json needs --verbose in print mode. Messages
  // go in as stream-json too, so stdin stays open for the chat's next ones, and for
  // steered ones. Claude is asked to write each file or folder it names as a link the chat
  // opens (see FileLinks.PROMPT). claude keeps the system prompt a conversation started
  // with and sends it again on --resume, until the conversation is compacted, so one
  // started before it was asked goes without it till then. --permission-prompt-tool stdio
  // has claude ask the app what it would ask you, rather than deny it (see Asking you
  // above), and claude starts with the rules and folders you've allowed for the tab's
  // session. --allow-dangerously-skip-permissions lets the chat switch it to Bypass
  // Permissions for a later message (see switchMode), which claude allows only when it was
  // started so; it doesn't start in that mode unless the message's is that. As root, claude
  // refuses to start with it, so it's left out on a host where it runs as root. It starts with
  // the model and effort level picked for the message, when either is (see
  // ModelPicks.args), which holds for a session it resumes too, as claude would otherwise
  // resume it on the model it was saved on. Every claude starts with the app's own MCP
  // server, whose tools Claude reports what it made with, such as a commit, for the chat's
  // side panel, and reads the task its session works on and sets its status with, when it
  // works on one, allowed without asking you (see AppMcpServer in appMcpServer.main.ts).
  // The app answers it through claude's own input and output, so a claude on a host has it
  // too. claude on the local machine also starts with the folders it may read without
  // asking and the rest that depends on the local machine's files (see localArgs), and one
  // on a host without it (see hostArgs).
  private args(permissionMode: PermissionMode, pick: ModelPick, sessionId: string | null, forkFrom: ForkPoint | null) {
    return [
      '-p',
      '--input-format', 'stream-json',
      '--output-format', 'stream-json',
      '--verbose',
      '--replay-user-messages',
      '--permission-mode', permissionMode,
      ...ModelPicks.args(pick),
      ...(this.host?.runsAsRoot() ? [] : ['--allow-dangerously-skip-permissions']),
      '--permission-prompt-tool', 'stdio',
      ...this.appServer.args(),
      ...(this.host ? this.hostArgs() : this.localArgs()),
      ...ClaudeSession.args(sessionId, forkFrom),
    ];
  }

  // What claude on the local machine starts with, besides what every claude does (see
  // args): the folders it may read without asking, the folder of the files attached to
  // messages, the chat's skills folder, which it loads the skills installed in the chat's
  // session from, and the folders you've allowed for the session; the rules you've
  // allowed; those skills' own folders to read (see SessionSkills in
  // sessionSkills.main.ts); the app's own plugin, so every session has the skills that
  // come with the app (see AppPlugin in src/lib/appPlugin.main.ts); and the ask to write
  // each file or folder it names as a link the chat opens (see FileLinks.PROMPT).
  private localArgs() {
    const skills = SessionSkills.prepare(TabClaude.skillsFolderOf(this.tabId));
    return [
      '--add-dir', Attachments.FOLDER, skills, ...this.tabGrants.grantedFolders(),
      ...this.tabGrants.grantArgs(),
      ...SessionSkills.settingsArgs(SessionSkills.linked(skills)),
      ...AppPlugin.args(AppPlugin.folder(app.getAppPath())),
      '--append-system-prompt', FileLinks.PROMPT,
    ];
  }

  // What claude on a host starts with, besides what every claude does (see args): the
  // project's sync folder, whose skills it loads (see SkillSyncs), whether or not it's there
  // yet, as claude finds the skills that come later too; and the folders and rules you've
  // allowed for the session, which claude there asked for. What the rest of localArgs gives
  // is on the local machine, where claude can't reach it.
  private hostArgs() {
    const synced = this.cwd === undefined ? [] : [path.posix.join(SyncTargets.projectFolder(this.cwd), SyncTargets.SYNC_FOLDER)];
    const folders = [...synced, ...this.tabGrants.grantedFolders()];
    return [...(folders.length > 0 ? ['--add-dir', ...folders] : []), ...this.tabGrants.grantArgs()];
  }

  // Starts the claude the chat works with, with args (see args): the mock claude in an app
  // started with --mock-claude, which on a mock host answers only once Claude is signed in
  // there; for a session on a host, claude there, as a process with a name of the tab's; or
  // else the claude installed here. A session on a host is always in a project there, whose
  // folder claude starts in (cwd).
  private startCli(args: string[]): ClaudeCli {
    const reach = MockHosts.ON ? this.host?.host.reach : undefined;
    const isSignedIn = () => reach === undefined || MockHosts.isSignedIn(reach);
    if (TabClaude.MOCK_CLAUDE) return new MockClaudeCli(args, this.cwd, TabClaude.MOCK_SCRIPT, isSignedIn);
    if (this.host) return new HostClaudeCli(this.host, this.host.newProcessName(`tab${this.tabId}`), args, this.cwd ?? '');
    return new RealClaudeCli(args, this.cwd);
  }

  // Follows what claude prints, each message as it comes (see read), and how it ends.
  private listen() {
    this.cli.on('stdout', (chunk) => {
      for (const message of this.printed.read(chunk)) this.read(message);
      if (this.catchingUp) return;
      this.awaitTurn();
      this.tellBusy();
      this.keepRecord();
    });
    this.cli.on('caughtUp', () => this.caughtUp());
    this.cli.on('stderr', (chunk) => {
      this.stderr = (this.stderr + chunk).slice(-TabClaude.MAX_STDERR);
    });
    this.cli.on('error', (error) => {
      const why = error.code === 'ENOENT' ? 'Could not find the claude command. Is Claude Code installed?' : error.message;
      this.gone(why, why);
    });
    // Ended without answering, claude says why on stderr, if anything; how it ended says
    // the rest, such as when it exits at once, printing nothing.
    this.cli.on('close', (code, signal) => {
      for (const message of this.printed.end()) this.read(message);
      const how = code === null ? `was terminated by ${signal}` : `exited with code ${code}`;
      const said = this.stderr.trim();
      this.gone(said || `claude ${how} without replying.`, said || `claude ${how}.`);
      this.whenClosed.resolve();
    });
  }

  // Has claude start on the run's message, in the permission mode it goes in (wanted),
  // with the model and effort level it goes with (pick). A run that waited (waited) is
  // told to the page again as it starts, as the page may have taken up a turn claude
  // started by itself meanwhile. Until claude has the message, stopping the run ends it
  // without sending it, rather than stopping claude, which isn't working on it yet. The
  // message goes with the run's ID as its own, which claude keeps as the message's ID in
  // the session, so the page knows the file checkpoint it starts (see rewindFiles.main.ts)
  // by the run it sent. A claude on a host isn't asked for the model it works with, as
  // the text box shows what's picked, or else what Claude Code's settings give here (see
  // ModelPicker).
  private async begin(from: WebContents, runId: string, run: Run, content: MessageContent, wanted: PermissionMode, pick: ModelPick, waited: boolean) {
    this.page = from;
    this.current = { id: runId, run };
    this.starting = { from, id: runId, run, content, wanted, pick };
    this.tellBusy();
    clearTimeout(this.idle);
    if (waited) this.tellRun(runId, run);
    run.interrupt = () => {};
    const problem = (await this.switchMode(wanted)) ?? (await this.switchPick(pick));
    // claude may have ended meanwhile, which ended the run too.
    if (this.current?.run !== run) return;
    this.starting = undefined;
    if (problem) return this.finishRun({ error: problem });
    if (run.stopping) return this.finishRun({ stopped: true });
    this.workOn(run);
    if (!this.host) this.cli.write(ModelSettings.REQUEST);
    this.write(runId, content);
  }

  // Takes the run up as the one claude works on: a message steered into it is written to
  // claude, a stop stops claude's turn, and your answers to what Claude asks go to claude.
  private workOn(run: Run) {
    run.steer = this.write;
    run.interrupt = this.interrupt;
    run.answerPermission = this.answerPermission;
    run.answerQuestions = this.answerQuestions;
  }

  // Drops a run that waits its turn (entry), as you've stopped it before claude has it: it
  // ends stopped.
  private drop(entry: WaitingRun) {
    const index = this.waiting.indexOf(entry);
    if (index < 0) return;
    this.waiting.splice(index, 1);
    ClaudeRuns.deliver(entry.from, entry.id, entry.run, { stopped: true }, true);
  }

  // Switches claude to the permission mode the run's message goes in (wanted), from
  // whatever it works in now, and resolves with why it couldn't, if it couldn't, such as
  // when an organization's settings rule out Bypass Permissions, or claude runs as root.
  private switchMode(wanted: PermissionMode) {
    if (wanted === 'bypassPermissions' && this.host?.runsAsRoot()) return Promise.resolve(TabClaude.NO_BYPASS_AS_ROOT);
    const name = TabClaude.claudeMode(wanted);
    if (name === this.mode) return Promise.resolve(undefined);
    return new Promise<string | undefined>((resolve) => {
      this.requests.ask('mode', { subtype: 'set_permission_mode', mode: name }, (response) => {
        if (response.subtype !== 'success') {
          resolve(`Claude couldn't switch permission modes: ${response.error || 'it gave no reason.'}`);
          return;
        }
        this.mode = name;
        resolve(undefined);
      });
    });
  }

  // Switches claude to the model and effort level the run's message goes with (pick), from
  // those it works with now, and resolves with why it couldn't, if it couldn't, such as
  // for a model claude doesn't offer. Neither takes a call to the model.
  private async switchPick(pick: ModelPick) {
    const problem = pick.model === this.pick.model ? undefined : await this.switchModel(pick.model);
    if (problem || pick.effort === this.pick.effort) return problem;
    return this.switchEffort(pick.effort);
  }

  // Switches claude to the model picked (model), or, when it's null, back to the one
  // Claude Code's settings name (see ModelReplies.settingsModelOf), which claude says when
  // asked, or else to its own default.
  private async switchModel(model: string | null) {
    const settings = model === null ? await this.request('settings', ModelSettings.GET_SETTINGS) : undefined;
    const name = model ?? ModelReplies.settingsModelOf(settings?.response) ?? 'default';
    const response = await this.request('model', { subtype: 'set_model', model: name });
    if (response.subtype !== 'success') return `Claude couldn't switch to ${model ?? 'the default model'}: ${response.error || 'it gave no reason.'}`;
    this.pick = { ...this.pick, model };
    return undefined;
  }

  // Switches claude to the effort level picked (effort), or, when it's null, back to the
  // one Claude Code's settings give, as a level picked in a session does, which claude
  // keeps apart from its settings files.
  private async switchEffort(effort: string | null) {
    const response = await this.request('effort', { subtype: 'apply_flag_settings', settings: { effortLevel: effort } });
    if (response.subtype !== 'success') return `Claude couldn't switch effort levels: ${response.error || 'it gave no reason.'}`;
    this.pick = { ...this.pick, effort };
    return undefined;
  }

  // Asks claude request, with an ID of its own that starts with kind (see
  // ControlRequests.ask), and resolves with its answer.
  private request(kind: string, request: Record<string, unknown>) {
    return new Promise<ControlResponse>((resolve) => this.requests.ask(kind, request, resolve));
  }

  // Takes up a turn claude started by itself as a run of its own, which the page takes
  // up as it does a run replayed to it, so it shows Claude at work, what Claude asks
  // you, and its answer; or the run that says claude ended on work in the background (see
  // cutOff).
  private adopt() {
    const runId = crypto.randomUUID();
    const run = ClaudeRuns.newRun(runId, this.tabId);
    this.keepRun(runId, run);
    this.current = { id: runId, run };
    clearTimeout(this.idle);
    this.workOn(run);
    this.tellRun(runId, run);
    this.tellBusy();
  }

  // Tells the page about the run claude works on now, for it to take up as its own.
  private tellRun(runId: string, run: Run) {
    const { finished, stopping, turnStartedAt } = run;
    ClaudeRuns.tell(this.page, this.tabId, { type: 'run', runId, finished, stopping, turnStartedAt, steps: run.steps, permissions: run.permissions, answers: [] });
  }

  // Tells the page whether claude has work under way (see busy), each time that changes.
  private tellBusy() {
    const now = this.busy();
    if (now === this.toldBusy) return;
    this.toldBusy = now;
    ClaudeRuns.tell(this.page, this.tabId, { type: 'busy', busy: now });
  }

  // claude starts a turn by itself at once when a task in the background ends while it
  // works on none, to tell Claude of it. If it hasn't within STALL_MS, it has nothing left
  // to tell after all, so that no longer keeps it at work (see busy), and it waits for
  // the chat's next message.
  private awaitTurn() {
    if (this.current || !this.backgroundTasks.pending()) return;
    clearTimeout(this.stall);
    this.stall = setTimeout(() => {
      this.backgroundTasks.clear();
      this.tellBusy();
      this.rest();
    }, TabClaude.STALL_MS);
  }

  // Gives the page the answer held back at the end of claude's last turn (see held), as
  // one the run goes on after, now that claude has started the turn it went on to, or
  // the run ends another way. A stop you asked for meanwhile is for that turn.
  private release() {
    const now = this.current;
    if (!now || !this.held) return;
    const { answer, at } = this.held;
    this.held = undefined;
    clearTimeout(this.stall);
    const { stopping } = now.run;
    ClaudeRuns.deliver(this.page, now.id, now.run, answer, false, at);
    now.run.stopping = stopping;
  }

  // Ends the run claude works on with its last answer (answer, which came at the time
  // at, when it was held back), and goes on to the next waiting, if any.
  private finishRun(answer: AnswerContent, at?: number) {
    const now = this.current;
    if (!now) return;
    this.release();
    this.current = null;
    this.starting = undefined;
    clearTimeout(this.stall);
    this.asked.clear();
    this.untaken.clear();
    ClaudeRuns.deliver(this.page, now.id, now.run, answer, true, at);
    this.next();
    this.tellBusy();
    this.keepRecord();
  }

  // Starts on the next run waiting, or else waits for one (see rest). Once claude is
  // ending, those waiting end without it.
  private next() {
    if (this.ending) {
      for (const each of this.waiting.splice(0)) {
        ClaudeRuns.deliver(each.from, each.id, each.run, { error: 'Claude Code exited before it could start on this message.' }, true);
      }
      return;
    }
    const after = this.waiting.shift();
    if (after) void this.begin(after.from, after.id, after.run, after.content, after.wanted, after.pick, true);
    else this.rest();
  }

  // Waits for the chat's next message, and closes claude once it has waited IDLE_MS,
  // unless it has work under way (see busy), such as something running in the
  // background, which it then waits for first: the app's own close must cut nothing off,
  // as it marks nothing failed (see gone).
  private rest() {
    clearTimeout(this.idle);
    if (!this.ending && !this.busy()) this.idle = setTimeout(this.close, TabClaude.IDLE_MS);
  }

  // Lets claude end, as closing its stdin does, once it has done what it was told; the
  // chat's next message starts another (see askClaude in ClaudeInput.main.ts).
  private readonly close = () => {
    if (this.ending) return;
    this.ending = true;
    clearTimeout(this.idle);
    this.leaveTab();
    this.forgetRecord();
    if (this.cli instanceof HostClaudeCli) this.cli.setOutlivesApp(false);
    this.cli.end();
  };

  // Leaves claude running as the app quits, when it's at work on a host, with its record as
  // it is now (see the top of this file).
  private leave() {
    if (!(this.cli instanceof HostClaudeCli)) return;
    clearTimeout(this.recording);
    this.writeRecord();
    if (this.cli.outlivesApp()) this.cli.leave();
  }

  // Has claude's record written soon, as something it says has changed: only for a claude on
  // a host, as one on the local machine ends with the app.
  private keepRecord() {
    if (!(this.cli instanceof HostClaudeCli) || TabClaude.quitting) return;
    this.recording ??= setTimeout(() => {
      this.recording = undefined;
      this.writeRecord();
    }, TabClaude.RECORD_MS);
  }

  // Writes claude's record while it's at work, and has it outlive the app, or forgets the
  // record once claude has nothing to do. One whose record the app is still catching up with
  // keeps it, with the messages that have come to wait since.
  private writeRecord() {
    if (this.ending || !(this.cli instanceof HostClaudeCli)) return;
    const record = this.catchingUp ? { ...this.catchingUp, waiting: this.waitingToKeep() } : this.record(this.cli);
    this.cli.setOutlivesApp(record !== undefined);
    if (record) TabClaude.records().keep(record);
    else this.forgetRecord();
  }

  // Forgets claude's record, unless another claude works for the tab now.
  private forgetRecord() {
    clearTimeout(this.recording);
    this.recording = undefined;
    if (this.cli instanceof HostClaudeCli && (TabClaude.claudes.get(this.tabId) ?? this) === this) TabClaude.records().forget(this.tabId);
  }

  // What the app keeps of claude, on the host (cli), as it is now, or undefined while it has
  // nothing to do, or hasn't started yet. A run whose message claude doesn't have yet is
  // kept as one that waits.
  private record(cli: HostClaudeCli): HostClaudeRecord | undefined {
    const progress = cli.progress();
    if (!this.host || !progress || !this.busy()) return undefined;
    const now = this.starting ? null : this.current;
    return {
      tabId: this.tabId,
      hostId: this.host.host.id,
      cwd: this.cwd,
      progress,
      session: this.session,
      mode: this.mode,
      pick: this.pick,
      run: now
        ? { id: now.id, turnStartedAt: now.run.turnStartedAt, stopping: now.run.stopping, answers: now.run.answers, numbered: now.run.answerNumbering.count() }
        : undefined,
      held: this.held,
      waiting: this.waitingToKeep(),
      untaken: [...this.untaken],
      asked: [...this.asked.keys()],
      grants: this.tabGrants.kept(),
      times: this.steps.times(),
      rateLimitAt: this.rateLimitAt,
    };
  }

  // The runs waiting for claude, as its record keeps them, the one it's about to start on
  // first, but not one you've stopped, which claude must never get.
  private waitingToKeep(): HostClaudeRecord['waiting'] {
    return [...(this.starting ? [this.starting] : []), ...this.waiting].filter(({ run }) => !run.stopping).map(({ id, content, wanted, pick }) => ({ id, content, wanted, pick }));
  }

  // Takes up what the record of a claude left running (left) says of it: the run it works
  // on, and those waiting, are the chat's again at once, so the chat shows Claude at work
  // while the app reaches the host, and what claude's messages say follows (see readAgain).
  private takeUpRecord(left: HostClaudeRecord) {
    this.catchingUp = left;
    if (this.cli instanceof HostClaudeCli) this.cli.setOutlivesApp(true);
    if (left.run) {
      const run = ClaudeRuns.keptRun(this.tabId, left.run);
      this.keepRun(left.run.id, run);
      this.current = { id: left.run.id, run };
      this.workOn(run);
    }
    for (const id of left.untaken) this.untaken.add(id);
    for (const { id, content, wanted, pick } of left.waiting) {
      const entry: WaitingRun = { from: this.page, id, run: ClaudeRuns.newRun(id, this.tabId), content, wanted, pick };
      entry.run.interrupt = () => this.drop(entry);
      this.keepRun(id, entry.run);
      this.waiting.push(entry);
    }
  }

  // Takes in again a message that the app had read before it last quit (message), only for
  // what it says of claude as it was then: the chat has what came of it, and claude has the
  // app's answers. Of its requests, only those that still wait on you (left's asked) are
  // taken in.
  private readAgain(message: StreamMessage, left: HostClaudeRecord) {
    this.steps.read(message);
    this.forkPoints.read(message);
    this.backgroundTasks.read(message);
    if (message.type === 'system' && message.subtype === 'init') {
      this.model = message.model;
      this.started = true;
    } else if (message.type === 'system' && message.subtype === 'session_title_changed') this.title = message.title;
    else if (message.type === 'rate_limit_event') this.rateLimit = message.rate_limit_info;
    else if (message.type === 'result') {
      this.steps.take(message.result);
      this.forkPoints.take(message.session_id);
    } else if (message.type === 'control_request' && left.asked.includes(message.request_id ?? '')) this.handleRequest(message);
  }

  // The app has read again all it had read of claude before it last quit: the chat is told
  // of Claude's work as it was then, and what claude has done since comes next.
  private caughtUp() {
    const left = this.catchingUp;
    if (!left) return;
    this.catchingUp = undefined;
    this.steps.setTimes(left.times);
    this.rateLimitAt = left.rateLimitAt;
    for (const call of this.steps.inBackground()) ClaudeRuns.tell(this.page, this.tabId, { type: 'background', call });
    const now = this.current;
    if (now) {
      if (now.run.stopping) this.steps.stop();
      now.run.steps = this.steps.underWay();
      this.tellRun(now.id, now.run);
      this.showPermissions();
      if (left.held) this.hold(left.held.answer, left.held.at);
    } else this.next();
    if (this.skillsChanged) this.requests.send({ subtype: 'reload_skills' });
    this.awaitTurn();
    this.tellBusy();
    this.keepRecord();
  }

  // Stops being the claude the tab's chat works with, if it still is one.
  private leaveTab() {
    if (TabClaude.claudes.get(this.tabId) === this) TabClaude.claudes.delete(this.tabId);
  }

  // claude has ended, or never started: the run it worked on ends with what went wrong
  // (error), unless you'd stopped it, which has stopped all the same, and so do the runs
  // waiting for it, and the commands and subagents it ran in the background. When it
  // ended by itself between runs, rather than as the app closed it, while work went on in
  // the background (see busy), that work has ended with it, which a run of its own says,
  // with why claude ended (why; see cutOff): as the user asked, a session cut off for a
  // reason you didn't mean is marked failed, never done. As the app quits, which ends every
  // chat's claude, the page is told nothing more, so the chat still has Claude at work
  // when it was last saved, and reopens saying the app was closed on it (see
  // SessionStore.load).
  private gone(error: string, why: string) {
    if (this.exited) return;
    const cutOff = !this.ending && !this.current && this.busy();
    this.exited = true;
    this.ending = true;
    clearTimeout(this.idle);
    clearInterval(this.outputs);
    if (!TabClaude.quitting) this.forgetRecord();
    this.leaveTab();
    this.requests.end();
    if (TabClaude.quitting) return;
    this.catchingUp = undefined;
    const now = this.current;
    if (now) {
      const usage = UsageLimits.reading(this.rateLimit, this.rateLimitAt);
      this.finishRun(now.run.stopping ? { stopped: true, usage, title: this.title, steps: this.steps.take() } : { error, usage, title: this.title, steps: this.steps.take() });
    } else if (cutOff) this.cutOff(why);
    else this.next();
    this.steps.end();
    this.backgroundTasks.end();
    this.tellBusy();
  }

  // Says, in a run of its own, that claude ended by itself (why) while work went on in
  // the background, which has ended with it, so the chat shows what went wrong as it
  // shows a turn that did, and its tab is marked failed.
  private cutOff(why: string) {
    this.adopt();
    const usage = UsageLimits.reading(this.rateLimit, this.rateLimitAt);
    this.finishRun({ error: `${why} ${TabClaude.CUT_OFF}`, usage, title: this.title, steps: this.steps.take() });
  }

  // A turn you stopped (see interrupt), or that stopped as you denied what Claude asked
  // for (see answerPermission), ends in an error, which is the stop's. A turn claude
  // couldn't start, such as one in a session to resume or fork that isn't there any
  // more, says why in its errors rather than in its result (see problemIn). A turn that
  // went wrong is forked where it ended, as a stopped one is: the conversation goes on from
  // there, and a rollback of the turn after it goes back to there (see Rollback.points
  // in rollback.ts).
  private answerOf(run: Run, result: StreamMessage): AnswerContent {
    const usage = UsageLimits.reading(this.rateLimit, this.rateLimitAt);
    const context = contextOf(result, this.model);
    const stopped = Boolean(result.is_error && run.stopping);
    const forkPoint = this.forkPoints.take(result.session_id, Boolean(result.is_error));
    const { title } = this;
    if (stopped) {
      return { stopped: true, sessionId: result.session_id, context, usage, title, steps: this.steps.take(), forkPoint };
    }
    if (result.is_error) {
      const problem = this.problemIn(result);
      // claude says that it isn't signed in as a message of Claude's too, which is no step.
      const steps = this.steps.take(problem.signIn && result.result);
      return { ...problem, sessionId: result.session_id, context, usage, title, steps, forkPoint };
    }
    return { reply: result.result ?? '', sessionId: result.session_id, context, usage, title, steps: this.steps.take(result.result), forkPoint };
  }

  // What went wrong in a turn that ended in an error (result), as claude says it. A claude
  // on a host that isn't signed in there says to run /login, which takes a terminal, so
  // its error says only that it isn't, marked for the chat to sign it in (signIn), and
  // whatever shows the sign-in on the host hears of it (see HostSignIns).
  private problemIn(result: StreamMessage): { error: string; signIn?: true } {
    const errors = result.errors?.filter((each) => typeof each === 'string').join('\n');
    const error = result.result || errors || result.subtype || '';
    if (!this.host || !SignedOutNotice.matches(error)) return { error };
    const { id, name } = this.host.host;
    HostSignIns.signedOut(id);
    return { error: `Claude isn't signed in on ${name}.`, signIn: true };
  }

  // Keeps claude's latest report of how much of your plan is used (info), with when it
  // came, for the answers after it to carry (see answerOf).
  private keepUsageReport(info: RateLimitInfo | undefined) {
    this.rateLimit = info;
    this.rateLimitAt = Date.now();
  }

  // Tells the page of the steps Claude took or that changed (changed) in the run claude
  // works on now, which keeps them for a chat that starts over.
  private showSteps(changed: Step[]) {
    const now = this.current;
    if (!now) return;
    for (const step of changed) {
      now.run.steps = TabClaude.withStep(now.run.steps, step);
      ClaudeRuns.tell(this.page, this.tabId, { type: 'step', runId: now.id, step });
    }
  }

  // Reads the end of what each command claude runs in the background has printed, every
  // OUTPUT_MS, for its step to keep its last line (see ClaudeSteps.output), one read at a
  // time for each. claude reads it from the file the command writes to, which costs no
  // tokens.
  private readonly readOutputs = () => {
    if (this.ending || this.catchingUp) return;
    for (const taskId of this.steps.commandsToRead()) {
      if (this.reading.has(taskId)) continue;
      this.reading.add(taskId);
      void this.taskOutput(taskId).then((result) => {
        this.reading.delete(taskId);
        if (result.error === undefined) this.showSteps(this.steps.output(taskId, result.output));
      });
    }
  };

  // Takes in a message claude printed (message; see StreamMessage): what it says of the
  // session and the turn it's on, the steps Claude takes, and claude's answers to the
  // app's requests and its own of the app.
  private read(message: StreamMessage) {
    if (typeof message.session_id === 'string' && message.session_id) this.session = message.session_id;
    if (this.catchingUp) {
      this.readAgain(message, this.catchingUp);
      return;
    }
    if (!this.current && TabClaude.ofTurn(message)) this.adopt();
    if (this.held && TabClaude.ofTurn(message)) this.release();
    const now = this.current;
    this.showSteps(this.steps.read(message));
    this.forkPoints.read(message);
    this.backgroundTasks.read(message);
    if (message.type === 'system' && message.subtype === 'init') {
      this.turnStarted(message);
    } else if (message.type === 'system' && message.subtype === 'status') {
      if (typeof message.permissionMode === 'string') this.mode = message.permissionMode;
    } else if (message.type === 'system' && message.subtype === 'background_tasks_changed') {
      // backgroundTasks has read which tasks run in the background now.
      if (!this.current) this.rest();
    } else if (message.type === 'system' && message.subtype === 'session_title_changed') this.title = message.title;
    else if (message.type === 'rate_limit_event') this.keepUsageReport(message.rate_limit_info);
    else if (message.type === 'control_response') this.answered(message.response);
    else if (message.type === 'control_request') this.handleRequest(message);
    else if (message.type === 'control_cancel_request' && this.asked.delete(message.request_id ?? '')) this.showPermissions();
    else if (message.type === 'user' && message.isReplay) this.taken(message.uuid);
    else if (message.type === 'result' && now) this.turnEnded(now.id, now.run, message);
  }

  // claude has started a turn (message, its system/init), on the model it names, in the
  // permission mode it says. Starting a turn, as taking in a message does (see taken), is
  // claude starting on the rest, which no longer stalls (see stall).
  private turnStarted(message: StreamMessage) {
    this.model = message.model;
    if (typeof message.permissionMode === 'string') this.mode = message.permissionMode;
    this.started = true;
    clearTimeout(this.stall);
  }

  // claude has taken in the message with the ID id, as its echo of the message says,
  // which is claude starting on the rest (see turnStarted).
  private taken(id: string | undefined) {
    this.untaken.delete(id ?? '');
    clearTimeout(this.stall);
  }

  // claude has ended its turn on the run with the ID runId (run) with result: the run
  // ends with its answer, unless claude goes on, to the messages steered into the run that
  // it hasn't taken in, or to tell Claude that a task in the background ended.
  private turnEnded(runId: string, run: Run, result: StreamMessage) {
    const answer = this.answerOf(run, result);
    if (!this.started) {
      // claude ends after a turn it couldn't start.
      this.close();
      this.finishRun(answer);
    } else if (this.untaken.size > 0) {
      this.answerBeforeUntaken(runId, run, answer);
    } else if (this.backgroundTasks.pending()) {
      this.hold(answer);
    } else {
      this.finishRun(answer);
    }
  }

  // Gives the page the run's answer (answer, of the run with the ID runId) as one the run
  // goes on after, as claude has still to take in the messages steered in as it finished
  // its turn, which it answers next. If it hasn't started on them within STALL_MS, it has
  // stopped without answering them, and the run ends.
  private answerBeforeUntaken(runId: string, run: Run, answer: AnswerContent) {
    ClaudeRuns.deliver(this.page, runId, run, { ...answer, untaken: [...this.untaken] }, false);
    this.stall = setTimeout(() => {
      this.close();
      this.finishRun(
        run.stopping
          ? { stopped: true, title: this.title, steps: this.steps.take() }
          : { error: 'Claude stopped without answering the messages sent as it finished its turn.', title: this.title, steps: this.steps.take() },
      );
    }, TabClaude.STALL_MS);
  }

  // claude goes straight on to tell Claude that a task in the background ended, so the
  // run goes on, and the answer to the turn it ended (answer) waits for that turn (see
  // release, and Going straight on, above). If claude starts none within STALL_MS, nothing
  // was left to tell after all, and the run ends with the answer, as it came (at).
  private hold(answer: AnswerContent, at = Date.now()) {
    this.held = { answer, at };
    this.stall = setTimeout(() => {
      this.backgroundTasks.clear();
      const last = this.held;
      this.held = undefined;
      if (last) this.finishRun(last.answer, last.at);
    }, TabClaude.STALL_MS);
  }

  // claude's answer to a control request of the app's (response): the settings it
  // applies (see ModelSettings.REQUEST), or one that something here waits on (see
  // ControlRequests). The settings go to the page when the chat has picked neither a model
  // nor an effort level, as they're then what Claude Code's settings give, which the page
  // shows for every chat that hasn't picked them; a chat that has shows its picks.
  private answered(response: ControlResponse | undefined) {
    const id = response?.request_id;
    if (!response || id === undefined) return;
    if (id === ModelSettings.ID) {
      const settings = ModelReplies.settingsOf(response.response);
      if (settings && this.pick.model === null && this.pick.effort === null) Bridge.send(this.page, 'claude:settings', settings);
      return;
    }
    this.requests.answered(response);
  }

  // Tells the page what claude waits on you to allow or deny now, and keeps it for a
  // chat that starts over (see 'claude:replay-runs' in ClaudeInput.main.ts).
  private showPermissions() {
    const now = this.current;
    if (!now) return;
    now.run.permissions = [...this.asked.values()].map((waiting) => waiting.request);
    ClaudeRuns.tell(this.page, this.tabId, { type: 'permissions', runId: now.id, permissions: now.run.permissions });
  }

  // Handles a request claude makes of the app (see claudePermissions.main.ts): one to use
  // a tool waits on you, unless the app answers it itself, as for a call you've allowed
  // for the session; an MCP message for the app's own server, whose tools Claude calls, the
  // server answers (see AppMcpServer in appMcpServer.main.ts); and any other kind is
  // refused, as nothing here would answer it.
  private handleRequest(message: StreamMessage) {
    const id = message.request_id;
    if (typeof id !== 'string') return;
    if (AppMcpServer.handles(message.request)) {
      this.cli.write(this.appServer.answer(id, message.request));
      return;
    }
    if (message.request?.subtype !== 'can_use_tool') {
      this.cli.write(ClaudePermissions.refusal(id, message.request?.subtype));
      return;
    }
    // claude's request to use a tool, by its subtype: the fields
    // claudePermissions.main.ts reads are each checked there before use.
    const ask = message.request as ToolPermissionAsk;
    const granted = this.tabGrants.grantedAnswer(id, ask);
    if (granted) {
      this.cli.write(granted);
      return;
    }
    this.asked.set(id, { ask, request: ClaudePermissions.requestOf(id, ask) });
    this.showPermissions();
  }

  // Gives claude your answer (decision) to its request with the ID requestId, while it
  // waits on it, and says whether it did. Denying stops Claude, as No does in Claude
  // Code: as with a stop (see interrupt), its turn ends in an error, which answerOf
  // takes for the stop, and the call you denied is a stopped one. What you allow for the
  // session is kept for the tab (see grant), and any other request waiting that it
  // covers goes ahead with it.
  private readonly answerPermission = (requestId: string, decision: PermissionDecision) => {
    const waitingOn = this.asked.get(requestId);
    const now = this.current;
    if (this.ending || !now || !waitingOn) return false;
    this.asked.delete(requestId);
    if (decision === 'deny') {
      now.run.stopping = true;
      this.steps.stop();
    }
    this.tabGrants.grant(waitingOn.ask, decision);
    this.cli.write(ClaudePermissions.answer(requestId, waitingOn.ask, decision));
    this.answerGranted();
    this.showPermissions();
    this.keepRecord();
    return true;
  };

  // Gives claude your answer (reply) to the questions it asks in its request with the ID
  // requestId, while it waits on it, and says whether it did: what you picked or typed
  // for each, or a reply of your own in place of them (see AskedQuestions). Skipping them
  // is denying the request, as answerPermission does.
  private readonly answerQuestions = (requestId: string, reply: QuestionsReply) => {
    const waitingOn = this.asked.get(requestId);
    if (this.ending || !this.current || !waitingOn) return false;
    this.asked.delete(requestId);
    this.cli.write(ClaudePermissions.answerQuestions(requestId, waitingOn.ask, reply));
    this.showPermissions();
    this.keepRecord();
    return true;
  };

  // Tells the page of something Claude reported it made (artifact; see AppMcpServer in
  // appMcpServer.main.ts), with when, for the chat to keep and its side panel to show,
  // and keeps it for a chat that starts over (see ReportedArtifacts).
  private readonly reportArtifact = (artifact: Artifact) => {
    ClaudeRuns.tell(this.page, this.tabId, { type: 'artifact', artifact: ReportedArtifacts.keep(this.tabId, artifact) });
  };

  // Lets each request still waiting on you that what you've allowed for the session now
  // covers go ahead (see ClaudePermissions.grantedAnswer).
  private answerGranted() {
    for (const [id, waiting] of this.asked) {
      const granted = this.tabGrants.grantedAnswer(id, waiting.ask);
      if (!granted) continue;
      this.asked.delete(id);
      this.cli.write(granted);
    }
  }

  // Writes a message (its content; see messageLine) to claude, with the ID id.
  private readonly write = (id: string, content: MessageContent) => {
    this.untaken.add(id);
    this.cli.write(TabClaude.messageLine(id, content));
    this.keepRecord();
  };

  // Stops what claude is answering, and any command it's running, as Esc does in
  // Claude Code. claude ends its turn with an error, which answerOf takes for the stop.
  // A stop asked for before claude has started on the message holds for it: claude
  // starts the turn and ends it at once. One that reaches claude after its turn has
  // ended does nothing.
  private readonly interrupt = () => {
    if (this.ending) return;
    this.steps.stop();
    this.stopTurn(false);
  };

  // Has claude stop its turn, and any command it's running, as Claude Code does when you
  // press Esc, and say it has. It then goes on to the messages written to it that it
  // hasn't started on, unless cancelQueued asks it to drop them as well.
  private stopTurn(cancelQueued: boolean) {
    this.requests.send(cancelQueued ? { subtype: 'interrupt', cancel_queued: true } : { subtype: 'interrupt' }, 'interrupt');
  }
}
