// Runs in the main process (see the top of main.ts): the claude that each chat beside it
// (ClaudeInput.tsx) works with, kept from one message to the next (see launchClaude), the
// runs the chat asks for through window.claude (see preload.ts), the messages it steers
// into them, and stopping them.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { app, type WebContents } from 'electron';
import type {
  Answer,
  AnswerContent,
  ForkPoint,
  PermissionDecision,
  PermissionMode,
  PermissionRequest,
  RunEvent,
  SendResult,
  Step,
  TaskOutput,
  UsageLimit,
} from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge.main.ts';
import { Attachments, type MessageContent } from './attachments.main.ts';
import { ClaudePermissions } from './claudePermissions.main.ts';
import type { ToolPermissionAsk } from './lib/interfaces/ToolPermissionAsk.main.ts';
import { ClaudeSession } from './claudeSession.main.ts';
import { ForkPoints } from './forkPoints.main.ts';
import { ClaudeSteps } from './claudeSteps.main.ts';
import { TaskNotifications } from './lib/taskNotifications.main.ts';
import { CommandOutput } from './lib/commandOutput.main.ts';
import { RewindFiles } from './lib/rewindFiles.main.ts';
import { SessionSkills } from './lib/sessionSkills.main.ts';
import { AppPlugin } from '../../lib/appPlugin.main.ts';
import type { ClaudeCli } from './lib/claudeCli.main.ts';
import { RealClaudeCli } from './lib/realClaudeCli.main.ts';
import { MockClaudeCli } from './lib/mockClaudeCli.main.ts';
import { ModelSettings } from './modelSettings.main.ts';
import { SessionStore } from '../../lib/sessionStore.main.ts';
import { FileLinks } from './components/message-list/components/reply-markdown/fileLinks.main.ts';
import { contextOf } from './components/text-box/components/context-meter/ContextMeter.main.ts';
import type { StreamMessage } from './lib/interfaces/StreamMessage.main.ts';
import type { ControlResponse } from './lib/interfaces/ControlResponse.main.ts';
import type { Run } from './lib/interfaces/Run.main.ts';
import type { WindowReading } from './lib/interfaces/WindowReading.main.ts';
import type { RateLimitInfo } from './lib/interfaces/RateLimitInfo.main.ts';
import type { TabClaude } from './lib/interfaces/TabClaude.main.ts';

// A block of a message's content: what Claude wrote, a summary of its thinking or a tool
// call, in one of Claude's messages, and a tool's result, in one claude sends back to it.
export type ContentBlock =
  | { type: 'text'; text?: string }
  | { type: 'thinking'; thinking?: string }
  | { type: 'tool_use'; id: string; name: string; input?: Record<string, unknown> }
  | { type: 'tool_result'; tool_use_id: string; content?: string | ContentBlock[]; is_error?: boolean }
  | { type: 'image' };

// The permission modes the page can ask for, as claude's --permission-mode flag names
// them. Any other value is refused rather than left out, because claude would then run
// in whatever mode its own settings pick.
const PERMISSION_MODES: PermissionMode[] = ['auto', 'manual', 'acceptEdits', 'dontAsk', 'bypassPermissions'];

// A message for claude to read on stdin, as a line of stream-json: its content is its
// text, or its images and text (see Attachments.messageContent in attachments.main.ts
// beside this file). id lets claude's echo of the message (--replay-user-messages) say
// when it has taken it in.
function messageLine(id: string, content: MessageContent) {
  const message = { type: 'user', uuid: id, session_id: '', parent_tool_use_id: null, message: { role: 'user', content } };
  return `${JSON.stringify(message)}\n`;
}

// What Claude Code sends when you press Esc, as a control request on claude's stdin:
// claude stops its turn, and any command it's running, and says it has. It then goes on
// to the messages written to it that it hasn't started on, unless cancelQueued asks it
// to drop them as well.
function interruptRequest(cancelQueued: boolean) {
  const request = cancelQueued ? { subtype: 'interrupt', cancel_queued: true } : { subtype: 'interrupt' };
  return `${JSON.stringify({ type: 'control_request', request_id: 'interrupt', request })}\n`;
}

// An ID the page sends: one of its own crypto.randomUUID()s, which names a run, or a
// message that claude keeps as the message's ID in the session; or one of claude's, for a
// session or an entry in it, which are UUIDs too.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Whether value, from the page, is where a session forks from (see ForkPoint). Its IDs go
// on claude's command line, so they must be IDs and nothing else.
function isForkPoint(value: unknown): value is ForkPoint {
  return (
    typeof value === 'object' &&
    value !== null &&
    'sessionId' in value &&
    typeof value.sessionId === 'string' &&
    UUID.test(value.sessionId) &&
    'at' in value &&
    typeof value.at === 'string' &&
    UUID.test(value.at)
  );
}

// The claude runs whose answers the page hasn't all saved yet (see Run), by the ID the
// page gave each as it asked, or the app gave a turn claude started by itself (see adopt
// in launchClaude).
//
// A run is kept here as well as told to the page, so that a chat that starts over
// while it works, as when the page reloads or a change to the chat's code is hot-loaded
// under npm run dev, takes it up where it is (see 'claude:follow' below), and no
// answer is lost on the way. So a chat going away doesn't stop its run: only its tab
// being deleted does.
const runs = new Map<string, Run>();

// What you've allowed for the rest of each tab's session, by the tab's number (see
// ClaudePermissions in claudePermissions.main.ts): it holds for the tab's chat until the
// tab is deleted or the app quits, beyond the claude the chat works with now, which
// forgets what its session was allowed when it ends (see launchClaude).
const grants = new Map<number, ClaudePermissions>();

// The grants of the tab numbered tabId, kept from the first.
function grantsOf(tabId: number) {
  let tabGrants = grants.get(tabId);
  if (!tabGrants) {
    tabGrants = new ClaudePermissions();
    grants.set(tabId, tabGrants);
  }
  return tabGrants;
}

// The folder the app keeps in its data folder for the chat of the tab numbered tabId, which
// the skills installed in the chat's session are linked into for its claude to load (see
// SessionSkills in lib/sessionSkills.main.ts).
function skillsFolderOf(tabId: number) {
  return path.join(app.getPath('userData'), 'chat-skills', String(tabId));
}

// How long a run waits, after an earlier answer, for claude to start on the messages it
// hasn't taken in, or to tell Claude that a task in the background ended (see
// launchClaude). It starts at once when it does.
const STALL_MS = 15_000;

// How long a chat's claude waits for the chat's next message before it's closed, to free
// the memory it holds, a few hundred MB: half an hour. One that still runs a command or
// subagent in the background is kept until it has none (see launchClaude).
const IDLE_MS = 30 * 60_000;

// How often the end of what each command in the background has printed is read, for the
// line under its step: often enough to follow a build or a server as it goes.
const OUTPUT_MS = 2000;

// The most of what claude says on stderr that's kept, its last, for an error when it
// ends: it can run for hours.
const MAX_STDERR = 16 * 1024;

// --mock-claude has each chat work with a stand-in for claude that calls no model
// (MockClaudeCli, in lib/mockClaudeCli.main.ts) in place of the claude that's installed,
// so the chat can be tried and checked at no cost: it answers every message with the same
// fixed messages, at the pace claude printed them. Only the chat's claude stands in: the
// model the text box names before a chat's first message, and a rollback, still ask the
// claude that's installed (see modelSettings.main.ts and lib/rewindFiles.main.ts).
const MOCK_CLAUDE = app.commandLine.hasSwitch('mock-claude');

// --mock-claude=<file> has the stand-in answer with the turns in file instead, a turn for
// each message, and give what the commands in them printed (see
// MockClaudeCli.scriptFrom), as the e2e tests give it, to have Claude ask before an
// edit, start subagents or run a command in the background. A file it can't read leaves
// it answering as without one, and says why.
function mockScript() {
  const file = app.commandLine.getSwitchValue('mock-claude');
  if (!file) return undefined;
  try {
    return MockClaudeCli.scriptFrom(file);
  } catch (error) {
    console.error(`Not answering with the turns in ${file}: ${(error as Error).message}`);
    return undefined;
  }
}
const MOCK_SCRIPT = mockScript();

// The steps so far with step, which claude sent as it took it or as it changed, in the
// place of the one with its ID, or added at the end.
function withStep(steps: Step[], step: Step) {
  const index = steps.findIndex((each) => each.id === step.id);
  return index < 0 ? [...steps, step] : steps.with(index, step);
}

// Tells the page (sender) something about the runs of the tab numbered tabId, as a
// 'claude:run-event' (see RunEvent in src/lib/bridge.ts). Everything about runs goes the
// one way, so the page has it in the order it happened.
function tell(sender: WebContents, tabId: number, event: RunEvent) {
  Bridge.send(sender, 'claude:run-event', tabId, event);
}

// Whether a session's folder (cwd) is one claude can start in: an absolute path to a
// folder that's there now. Resolves with an error message when it isn't.
async function folderProblem(cwd: string) {
  if (typeof cwd !== 'string' || !path.isAbsolute(cwd)) return "The app couldn't tell which folder the session is in.";
  try {
    if ((await fs.promises.stat(cwd)).isDirectory()) return undefined;
  } catch {
    // Gone, or out of reach: said below.
  }
  return `The project's folder isn't there any more: ${cwd}`;
}

// How close your account is to its usage limit, from the last report of it claude made
// during a turn (info, its rate_limit_info): { percent, window, resetsAt } for the
// window nearest its limit, or undefined when claude made none. percent is how much of
// that window is used, 100 once it's reached; window says which it is, as claude names
// it ('five_hour', 'seven_day', ...); and resetsAt is when it starts again (a Date.now()
// time), when claude says. AccountUsage, in accountUsage.ts beside this file, shares it
// with every chat, and UsageLimitSign shows it.
function usageLimitOf(info: RateLimitInfo | undefined): UsageLimit | undefined {
  if (!info) return undefined;
  const windows: (WindowReading & { window?: string })[] = Object.entries(info.unifiedWindows ?? {}).map(([window, reading]) => ({ window, ...reading }));
  if (windows.length === 0) windows.push({ ...info, window: info.rateLimitType });
  const known = windows.filter((reading) => Number.isFinite(reading.utilization) || reading.status === 'rejected');
  if (known.length === 0) return undefined;
  const used = (reading: WindowReading) => (reading.status === 'rejected' ? 1 : (reading.utilization ?? 0));
  // The fullest window, and of two as full, the one that resets later.
  const nearest = known.reduce((worst, reading) =>
    used(reading) > used(worst) || (used(reading) === used(worst) && (reading.resetsAt ?? 0) > (worst.resetsAt ?? 0)) ? reading : worst,
  );
  return {
    percent: used(nearest) * 100,
    window: nearest.window ?? undefined,
    resetsAt: nearest.resetsAt ? nearest.resetsAt * 1000 : undefined,
  };
}

// A run before claude has started on it (see Run), for the chat of the tab
// numbered tabId.
function newRun(tabId: number): Run {
  return {
    tabId,
    turnStartedAt: Date.now(),
    steps: [],
    permissions: [],
    answers: [],
    delivered: 0,
    finished: false,
    stopping: false,
    steer: null,
    interrupt: null,
    answerPermission: null,
  };
}

// An answer to the run with the ID runId (run), kept until the page has saved it, and
// told to the page (sender), which came now, or at the time at when it was held back.
// The steps so far go with it. Whatever it is, it's the answer to what you stopped, if
// you did. A final one ends the run.
function deliver(sender: WebContents, runId: string, run: Run, fields: AnswerContent, final: boolean, at = Date.now()) {
  const answer: Answer = { ...fields, id: `${runId}:${run.delivered++}`, startedAt: run.turnStartedAt, at, final };
  run.answers.push(answer);
  run.steps = [];
  run.stopping = false;
  if (final) {
    run.finished = true;
    run.permissions = [];
    run.steer = null;
    run.interrupt = null;
    run.answerPermission = null;
  } else {
    run.turnStartedAt = answer.at;
  }
  tell(sender, run.tabId, { type: 'answer', runId, answer });
}

// A permission mode as claude names it once it runs, which calls Manual 'default'.
function claudeMode(mode: PermissionMode) {
  return mode === 'manual' ? 'default' : mode;
}

// A control request (request) for claude's stdin, with the ID id.
function controlLine(id: string, request: Record<string, unknown>) {
  return `${JSON.stringify({ type: 'control_request', request_id: id, request })}\n`;
}

// The claude each tab's chat works with, by the tab's number, while it's there.
const claudes = new Map<number, TabClaude>();

// Starts a claude for the chat of the tab numbered tabId, which the chat then works with
// from one message to the next, as the Claude Code extension for VS Code keeps one for
// each conversation: it takes each message the chat sends in turn (see ask), and keeps
// all it holds of the session between them, such as what you've allowed for it, the tools
// and MCP servers it has loaded, and the commands and subagents it runs in the
// background. It works in the session's folder (cwd: its project's folder, or a fork's
// own worktree; or when it has none the folder the app was started from), on the session
// sessionId, or a new one forked from forkFrom, or else a new conversation (see
// ClaudeSession.args in claudeSession.main.ts), in the given permission mode at first.
// sender is the page that asked.
//
// It's closed once it has waited IDLE_MS for a message while it runs nothing in the
// background, to free the memory it holds, and it ends when it fails, and when its tab
// is deleted (see end). The chat's next message then starts another, which goes on in
// the same session, with the rules and folders you've allowed for it (see grants
// above), as that claude knows nothing of what this one was allowed.
//
// What comes of each run goes to the page as it comes (see tell):
// - { type: 'step', runId, step } for each step Claude takes, as it takes it, and again
//   each time it changes, such as when a tool call's result comes.
// - { type: 'permissions', runId, permissions } each time what Claude waits on you to
//   allow or deny changes (see Asking you below).
// - { type: 'answer', runId, answer } for each answer: { reply, ... } or { error, ... },
//   or { stopped: true, ... } when you stopped Claude before it answered (see interrupt
//   below), with sessionId, context, how full the conversation is (see contextOf in
//   ContextMeter.main.ts), limit, how close your account is to its usage limit (see
//   usageLimitOf above), title, the session's name when claude gave one, steps, what
//   Claude did on the way (see claudeSteps.main.ts), and forkPoint, where the
//   conversation can be forked at it, when there is one (see ForkPoints in
//   forkPoints.main.ts); and id, the answer's ID, startedAt and at, when claude
//   started on it and when it came, and final, whether the run ends with it.
// - { type: 'run', runId, ... } as claude starts a turn by itself, as it does when a
//   command or subagent it runs in the background ends while it waits for a message:
//   the turn is a run of its own, which the chat takes up as it does a run it follows
//   (see adopt, and 'claude:follow' below). A message the chat sends meanwhile waits for
//   it, and the chat takes up its run once claude starts on it.
// - { type: 'background', call } for a subagent in the background of an answer already
//   given, which works on after it, as claude says of it (see ClaudeSteps in
//   claudeSteps.main.ts), whether or not claude works on a turn then. When claude ends,
//   each still at work has ended with it, and is told as stopped.
//
// Until it answers, more messages can be steered into a run (see steerClaude). claude
// takes one in while it works, at its next step, and answers it with the rest. One that
// comes as claude is already writing its answer gets an answer of its own right after:
// then the earlier answer isn't final, and also has untaken, the IDs of the messages it
// came before, and the run goes on. The run ends with the answer that comes once claude
// has taken in every message and told Claude of every task that ended in the background
// (see Going straight on, below), or when it's ended (see end), or with the first answer
// when claude couldn't start a turn at all.
//
// Going straight on: a command or subagent claude runs in the background that ends while
// Claude answers, too late for claude to tell Claude of it in that answer, as when it
// ends while claude waits on a request to the model that then fails, has claude start a
// turn by itself the moment that answer is done, to tell Claude of it (see
// TaskNotifications in lib/taskNotifications.main.ts). That turn is part of the
// run: the answer isn't final, and the run goes on, so the page shows Claude still at
// work rather than done, waiting on you, and then at work again, which would mark its tab
// unread and tell you twice. The answer waits until claude starts that turn, so that if
// claude starts none after all, the run still ends with it, as it came.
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
// it (see 'claude:answer-permission' below). Denying stops Claude there, as No does in
// Claude Code, so the turn's answer is a stopped one. What you've allowed for the rest
// of the tab's session (see grants above) isn't put to you again: claude allows what it
// was told to for the session, the app answers a call you allowed itself, and a claude
// started later starts with the rules and folders you've allowed.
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
function launchClaude(
  tabId: number,
  sender: WebContents,
  cwd: string | undefined,
  permissionMode: PermissionMode,
  sessionId: string | null,
  forkFrom: ForkPoint | null,
): TabClaude {
  // stream-json needs --verbose in print mode. Messages go in as stream-json too, so
  // stdin stays open for the chat's next ones, and for steered ones. Claude is asked to
  // write each file or folder it names as a link the chat opens (see FileLinks.PROMPT).
  // claude keeps the system prompt a conversation started with and sends it again on
  // --resume, until the conversation is compacted, so one started before it was asked
  // goes without it till then. --permission-prompt-tool stdio has claude ask the app
  // what it would ask you, rather than deny it (see Asking you above), and claude starts
  // with the rules and folders you've allowed for the tab's session.
  // --allow-dangerously-skip-permissions lets the chat switch it to Bypass Permissions
  // for a later message (see switchMode), which claude allows only when it was started
  // so; it doesn't start in that mode unless the message's is that. claude also starts
  // with the chat's skills folder, which it loads the skills installed in the chat's
  // session from, and those skills' own folders to read (see SessionSkills in
  // lib/sessionSkills.main.ts); and with the app's own plugin, so every session has the
  // skills that come with the app (see AppPlugin in src/lib/appPlugin.main.ts).
  const tabGrants = grantsOf(tabId);
  const skills = SessionSkills.prepare(skillsFolderOf(tabId));
  const args = [
    '-p',
    '--input-format', 'stream-json',
    '--output-format', 'stream-json',
    '--verbose',
    '--replay-user-messages',
    '--permission-mode', permissionMode,
    '--allow-dangerously-skip-permissions',
    '--permission-prompt-tool', 'stdio',
    '--add-dir', Attachments.FOLDER, skills, ...tabGrants.grantedFolders(),
    ...tabGrants.grantArgs(),
    ...SessionSkills.settingsArgs(SessionSkills.linked(skills)),
    ...AppPlugin.args(AppPlugin.folder(app.getAppPath())),
    '--append-system-prompt', FileLinks.PROMPT,
    ...ClaudeSession.args(sessionId, forkFrom),
  ];
  // The claude that's installed, or the stand-in for it (see MOCK_CLAUDE above).
  const cli: ClaudeCli = MOCK_CLAUDE ? new MockClaudeCli(args, cwd, MOCK_SCRIPT) : new RealClaudeCli(args, cwd);
  // The page the chat is in, which what comes of claude's runs goes to: the one that
  // asked last.
  let page = sender;
  // The session claude works in, and its permission mode as claude names it (see
  // claudeMode), as it last said.
  let session = sessionId ?? undefined;
  let mode = claudeMode(permissionMode);
  let model: string | undefined;
  let rateLimit: RateLimitInfo | undefined;
  let title: string | undefined;
  const steps = new ClaudeSteps((call) => tell(page, tabId, { type: 'background', call }));
  const forkPoints = new ForkPoints();
  const notifications = new TaskNotifications();
  let stderr = '';
  let partial = '';
  // The IDs of the messages written to claude that it hasn't taken in yet.
  const untaken = new Set<string>();
  // Whether claude has started a turn. One that couldn't start any, such as in a
  // session to resume or fork that isn't there any more, prints a result before it has
  // taken in a message, and then exits without taking in the rest.
  let started = false;
  // Whether claude is ending, as asked (see close) or by itself, and whether it has.
  let ending = false;
  let exited = false;
  // After an earlier answer, claude starts a turn for the messages it hasn't taken in, or
  // to tell Claude that a task in the background ended, at once; if it doesn't within
  // STALL_MS, the run ends rather than waiting.
  let stall: NodeJS.Timeout | undefined;
  // The answer that ended claude's last turn, and when it came, while it waits for the
  // turn claude goes straight on to, to tell Claude that a task in the background ended
  // (see release, and the result in read).
  let held: { answer: AnswerContent; at: number } | undefined;
  // Closes claude once it has waited IDLE_MS for a message (see rest).
  let idle: NodeJS.Timeout | undefined;
  // Whether the page was last told that claude has work under way (see tellBusy).
  let toldBusy = false;
  // What claude waits on you to allow or deny, by its ID for each request, the oldest
  // first: the request as claude made it (ask), which the answer goes by, and as the
  // chat shows it (request; see claudePermissions.main.ts).
  const asked = new Map<string, { ask: ToolPermissionAsk; request: PermissionRequest }>();
  // The run claude works on now, and the runs waiting their turn, the next first (see
  // ask): one the chat asks for while claude works on a turn it started by itself.
  let current: { id: string; run: Run } | null = null;
  const waiting: { from: WebContents; id: string; run: Run; begin: () => void }[] = [];
  // The control requests claude hasn't answered yet, by their IDs, each with what's done
  // with its answer.
  const controls = new Map<string, (response: ControlResponse) => void>();
  // The task IDs of the commands in the background whose output is being read, and what
  // reads each's every OUTPUT_MS while it runs (see readOutputs).
  const reading = new Set<string>();
  const outputs = setInterval(readOutputs, OUTPUT_MS);
  // Resolves the claude's closed (see TabClaude) once it has exited.
  let markClosed = () => {};
  const closed = new Promise<void>((resolve) => {
    markClosed = resolve;
  });
  const claude: TabClaude = { takes, ask, control, taskOutput, useSkills, inBackground: () => steps.inBackground(), busy, end, closed };

  function takes(wanted: string | null, folder: string | undefined) {
    return !ending && folder === cwd && wanted !== null && wanted === session;
  }

  // Starts the run now, while claude works on nothing, or else once it has done with the
  // runs before it. Stopping one that waits drops it before claude has it.
  function ask(from: WebContents, runId: string, run: Run, content: MessageContent, wanted: PermissionMode) {
    if (!current && waiting.length === 0) {
      void begin(from, runId, run, content, wanted, false);
      return;
    }
    const entry = { from, id: runId, run, begin: () => void begin(from, runId, run, content, wanted, true) };
    waiting.push(entry);
    run.interrupt = () => {
      const index = waiting.indexOf(entry);
      if (index < 0) return;
      waiting.splice(index, 1);
      deliver(from, runId, run, { stopped: true }, true);
    };
  }

  // Has claude start on the run's message, in the permission mode it goes in (wanted).
  // A run that waited (waited) is told to the page again as it starts, as the page may
  // have taken up a turn claude started by itself meanwhile. Until claude has the
  // message, stopping the run ends it without sending it, rather than stopping claude,
  // which isn't working on it yet. The message goes with the run's ID as its own, which
  // claude keeps as the message's ID in the session, so the page knows the file
  // checkpoint it starts (see rewindFiles.main.ts) by the run it sent.
  async function begin(from: WebContents, runId: string, run: Run, content: MessageContent, wanted: PermissionMode, waited: boolean) {
    page = from;
    current = { id: runId, run };
    tellBusy();
    clearTimeout(idle);
    if (waited) tellRun(runId, run);
    run.interrupt = () => {};
    const problem = await switchMode(wanted);
    // claude may have ended meanwhile, which ended the run too.
    if (current?.run !== run) return;
    if (problem) return finishRun({ error: problem });
    if (run.stopping) return finishRun({ stopped: true });
    run.steer = write;
    run.interrupt = interrupt;
    run.answerPermission = answerPermission;
    cli.write(ModelSettings.REQUEST);
    write(runId, content);
  }

  // Switches claude to the permission mode the run's message goes in (wanted), from
  // whatever it works in now, and resolves with why it couldn't, if it couldn't, such as
  // when an organization's settings rule out Bypass Permissions.
  function switchMode(wanted: PermissionMode) {
    const name = claudeMode(wanted);
    if (name === mode) return Promise.resolve(undefined);
    return new Promise<string | undefined>((resolve) => {
      const id = `mode-${crypto.randomUUID()}`;
      controls.set(id, (response) => {
        if (response.subtype !== 'success') {
          resolve(`Claude couldn't switch permission modes: ${response.error || 'it gave no reason.'}`);
          return;
        }
        mode = name;
        resolve(undefined);
      });
      cli.write(controlLine(id, { subtype: 'set_permission_mode', mode: name }));
    });
  }

  // Takes up a turn claude started by itself as a run of its own, which the page takes
  // up as it does a run it follows, so it shows Claude at work, what Claude asks you,
  // and its answer.
  function adopt() {
    const runId = crypto.randomUUID();
    const run = newRun(tabId);
    runs.set(runId, run);
    current = { id: runId, run };
    clearTimeout(idle);
    run.steer = write;
    run.interrupt = interrupt;
    run.answerPermission = answerPermission;
    tellRun(runId, run);
    tellBusy();
  }

  // Tells the page about the run claude works on now, for it to take up as its own.
  function tellRun(runId: string, run: Run) {
    const { finished, stopping, turnStartedAt } = run;
    tell(page, tabId, { type: 'run', runId, finished, stopping, turnStartedAt, steps: run.steps, permissions: run.permissions, answers: [] });
  }

  // Whether claude has work under way for the chat: a turn; a command or subagent it runs
  // in the background, until it says it has ended, such as a build Claude left running as
  // it answered; or the end of a task in the background that it has still to tell Claude
  // of, which it starts a turn for at once (see TaskNotifications). The page counts the
  // tab as at work until none is left (see 'busy' in RunEvent), so, as the user asked, a
  // tab isn't done while anything works on in the background, nor done and then at work
  // again as Claude starts on what came of it.
  function busy() {
    return current !== null || notifications.running() || steps.anyInBackground() || notifications.pending();
  }

  // Tells the page whether claude has work under way (see busy), each time that changes.
  function tellBusy() {
    const now = busy();
    if (now === toldBusy) return;
    toldBusy = now;
    tell(page, tabId, { type: 'busy', busy: now });
  }

  // claude starts a turn by itself at once when a task in the background ends while it
  // works on none, to tell Claude of it. If it hasn't within STALL_MS, it has nothing left
  // to tell after all, so that no longer keeps it at work (see busy).
  function awaitTurn() {
    if (current || !notifications.pending()) return;
    clearTimeout(stall);
    stall = setTimeout(() => {
      notifications.clear();
      tellBusy();
    }, STALL_MS);
  }

  // Gives the page the answer held back at the end of claude's last turn (see held), as
  // one the run goes on after, now that claude has started the turn it went on to, or
  // the run ends another way. A stop you asked for meanwhile is for that turn.
  function release() {
    const now = current;
    if (!now || !held) return;
    const { answer, at } = held;
    held = undefined;
    clearTimeout(stall);
    const { stopping } = now.run;
    deliver(page, now.id, now.run, answer, false, at);
    now.run.stopping = stopping;
  }

  // Ends the run claude works on with its last answer (answer, which came at the time
  // at, when it was held back), and goes on to the next waiting, if any.
  function finishRun(answer: AnswerContent, at?: number) {
    const now = current;
    if (!now) return;
    release();
    current = null;
    clearTimeout(stall);
    asked.clear();
    untaken.clear();
    deliver(page, now.id, now.run, answer, true, at);
    next();
    tellBusy();
  }

  // Starts on the next run waiting, or else waits for one (see rest). Once claude is
  // ending, those waiting end without it.
  function next() {
    if (ending) {
      for (const each of waiting.splice(0)) {
        deliver(each.from, each.id, each.run, { error: 'Claude ended before it could start on this message.' }, true);
      }
      return;
    }
    const after = waiting.shift();
    if (after) after.begin();
    else rest();
  }

  // Waits for the chat's next message, and closes claude once it has waited IDLE_MS,
  // unless it runs something in the background, which it then waits for first.
  function rest() {
    clearTimeout(idle);
    if (!ending && !current && !notifications.running()) idle = setTimeout(close, IDLE_MS);
  }

  // Lets claude end, as closing its stdin does, once it has done what it was told; the
  // chat's next message starts another (see askClaude).
  function close() {
    if (ending) return;
    ending = true;
    clearTimeout(idle);
    if (claudes.get(tabId) === claude) claudes.delete(tabId);
    cli.end();
  }

  // claude has ended, or never started (error): the run it worked on ends with what went
  // wrong, unless you'd stopped it, which has stopped all the same, and so do the runs
  // waiting for it, and the commands and subagents it ran in the background.
  function gone(error: string) {
    if (exited) return;
    exited = true;
    ending = true;
    clearTimeout(idle);
    clearInterval(outputs);
    if (claudes.get(tabId) === claude) claudes.delete(tabId);
    for (const settle of controls.values()) settle({ subtype: 'error', error: 'claude ended.' });
    controls.clear();
    const now = current;
    if (now) {
      const limit = usageLimitOf(rateLimit);
      finishRun(now.run.stopping ? { stopped: true, limit, title, steps: steps.take() } : { error, limit, title, steps: steps.take() });
    } else next();
    steps.end();
    notifications.end();
    tellBusy();
  }

  // A turn you stopped (see interrupt), or that stopped as you denied what Claude asked
  // for (see answerPermission), ends in an error, which is the stop's. A turn claude
  // couldn't start, such as one in a session to resume or fork that isn't there any
  // more, says why in its errors rather than in its result. A turn that went wrong is
  // forked where it ended, as a stopped one is: the conversation goes on from there, and
  // a rollback of the exchange after it goes back to there (see Rollback.points in
  // lib/rollback.ts).
  function answerOf(run: Run, result: StreamMessage): AnswerContent {
    const limit = usageLimitOf(rateLimit);
    const context = contextOf(result, model);
    const stopped = Boolean(result.is_error && run.stopping);
    const forkPoint = forkPoints.take(result.session_id, Boolean(result.is_error));
    if (stopped) {
      return { stopped: true, sessionId: result.session_id, context, limit, title, steps: steps.take(), forkPoint };
    }
    if (result.is_error) {
      const errors = result.errors?.filter((each) => typeof each === 'string').join('\n');
      return { error: result.result || errors || result.subtype || '', sessionId: result.session_id, context, limit, title, steps: steps.take(), forkPoint };
    }
    return { reply: result.result ?? '', sessionId: result.session_id, context, limit, title, steps: steps.take(result.result), forkPoint };
  }

  // Whether a message of claude's (message) is of a turn, which claude only prints while
  // it works on one: its start, one of Claude's messages, or a call that waits on you.
  function ofTurn(message: StreamMessage) {
    return (
      (message.type === 'system' && message.subtype === 'init') ||
      message.type === 'assistant' ||
      (message.type === 'control_request' && message.request?.subtype === 'can_use_tool')
    );
  }

  // Tells the page of the steps Claude took or that changed (changed) in the run claude
  // works on now, which keeps them for a chat that starts over.
  function showSteps(changed: Step[]) {
    const now = current;
    if (!now) return;
    for (const step of changed) {
      now.run.steps = withStep(now.run.steps, step);
      tell(page, tabId, { type: 'step', runId: now.id, step });
    }
  }

  // Reads the end of what each command claude runs in the background has printed, every
  // OUTPUT_MS, for its step to keep its last line (see ClaudeSteps.output), one read at a
  // time for each. claude reads it from the file the command writes to, which costs no
  // tokens.
  function readOutputs() {
    if (ending) return;
    for (const taskId of steps.commandsToRead()) {
      if (reading.has(taskId)) continue;
      reading.add(taskId);
      void taskOutput(taskId).then((result) => {
        reading.delete(taskId);
        if (result.error === undefined) showSteps(steps.output(taskId, result.output));
      });
    }
  }

  // Asks claude for the end of what the command with the task ID taskId has printed, and
  // resolves with it, or with why claude couldn't say, such as when it has ended.
  function taskOutput(taskId: string): Promise<TaskOutput> {
    if (ending) return Promise.resolve({ error: 'The claude that ran the command has ended.' });
    return new Promise((resolve) => {
      const id = `output-${crypto.randomUUID()}`;
      controls.set(id, (response) => resolve(CommandOutput.of(response)));
      cli.write(controlLine(id, { subtype: 'get_task_output', task_id: taskId }));
    });
  }

  function read(line: string) {
    let message: StreamMessage;
    try {
      message = JSON.parse(line);
    } catch {
      return;
    }
    if (typeof message.session_id === 'string' && message.session_id) session = message.session_id;
    if (!current && ofTurn(message)) adopt();
    if (held && ofTurn(message)) release();
    const now = current;
    showSteps(steps.read(message));
    forkPoints.read(message);
    notifications.read(message);
    // Starting a turn, or taking in a message, is claude starting on the rest.
    if (message.type === 'system' && message.subtype === 'init') {
      model = message.model;
      if (typeof message.permissionMode === 'string') mode = message.permissionMode;
      started = true;
      clearTimeout(stall);
    } else if (message.type === 'system' && message.subtype === 'status') {
      if (typeof message.permissionMode === 'string') mode = message.permissionMode;
    } else if (message.type === 'system' && message.subtype === 'background_tasks_changed') {
      // notifications has read which tasks run in the background now.
      if (!current) rest();
    } else if (message.type === 'system' && message.subtype === 'session_title_changed') title = message.title;
    else if (message.type === 'rate_limit_event') rateLimit = message.rate_limit_info;
    else if (message.type === 'control_response') answered(message.response);
    else if (message.type === 'control_request') handleRequest(message);
    else if (message.type === 'control_cancel_request' && asked.delete(message.request_id ?? '')) showPermissions();
    else if (message.type === 'user' && message.isReplay) {
      untaken.delete(message.uuid ?? '');
      clearTimeout(stall);
    } else if (message.type === 'result' && now) {
      const answer = answerOf(now.run, message);
      // claude ends after a turn it couldn't start.
      if (!started) {
        close();
        finishRun(answer);
        return;
      }
      if (untaken.size > 0) {
        deliver(page, now.id, now.run, { ...answer, untaken: [...untaken] }, false);
        stall = setTimeout(() => {
          close();
          finishRun(
            now.run.stopping
              ? { stopped: true, title, steps: steps.take() }
              : { error: 'Claude stopped without answering the messages sent as it finished its turn.', title, steps: steps.take() },
          );
        }, STALL_MS);
        return;
      }
      // claude goes straight on to tell Claude that a task in the background ended, so
      // the run goes on, and the answer waits for that turn (see Going straight on,
      // above). If claude starts none after all, nothing was left to tell.
      if (notifications.pending()) {
        held = { answer, at: Date.now() };
        stall = setTimeout(() => {
          notifications.clear();
          const last = held;
          held = undefined;
          if (last) finishRun(last.answer, last.at);
        }, STALL_MS);
        return;
      }
      finishRun(answer);
    }
  }

  // claude's answer to a control request of the app's (response): the settings it
  // applies (see ModelSettings.REQUEST), which go to the page, or one that something here
  // waits on (see controls).
  function answered(response: ControlResponse | undefined) {
    const id = response?.request_id;
    if (!response || id === undefined) return;
    if (id === ModelSettings.ID) {
      const settings = ModelSettings.of(response.response);
      if (settings) Bridge.send(page, 'claude:settings', settings);
      return;
    }
    const settle = controls.get(id);
    if (!settle) return;
    controls.delete(id);
    settle(response);
  }

  // Tells the page what claude waits on you to allow or deny now, and keeps it for a
  // chat that starts over (see 'claude:follow').
  function showPermissions() {
    const now = current;
    if (!now) return;
    now.run.permissions = [...asked.values()].map((waiting) => waiting.request);
    tell(page, tabId, { type: 'permissions', runId: now.id, permissions: now.run.permissions });
  }

  // Handles a request claude makes of the app (see claudePermissions.main.ts): one to use
  // a tool waits on you, unless the app answers it itself, as for a call you've allowed
  // for the session, and any other kind is refused, as nothing here would answer it.
  function handleRequest(message: StreamMessage) {
    const id = message.request_id;
    if (typeof id !== 'string') return;
    if (message.request?.subtype !== 'can_use_tool') {
      cli.write(ClaudePermissions.refusal(id, message.request?.subtype));
      return;
    }
    // claude's request to use a tool, by its subtype: the fields
    // claudePermissions.main.ts reads are each checked there before use.
    const ask = message.request as ToolPermissionAsk;
    const automatic = ClaudePermissions.automaticAnswer(id, ask) ?? tabGrants.grantedAnswer(id, ask);
    if (automatic) {
      cli.write(automatic);
      return;
    }
    asked.set(id, { ask, request: ClaudePermissions.requestOf(id, ask) });
    showPermissions();
  }

  // Gives claude your answer (decision) to its request with the ID requestId, while it
  // waits on it, and says whether it did. Denying stops Claude, as No does in Claude
  // Code: as with a stop (see interrupt), its turn ends in an error, which answerOf
  // takes for the stop, and the call you denied is a stopped one. What you allow for the
  // session is kept for the tab (see grant), and any other request waiting that it
  // covers goes ahead with it.
  function answerPermission(requestId: string, decision: PermissionDecision) {
    const waitingOn = asked.get(requestId);
    const now = current;
    if (ending || !now || !waitingOn) return false;
    asked.delete(requestId);
    if (decision === 'deny') {
      now.run.stopping = true;
      steps.stop();
    }
    tabGrants.grant(waitingOn.ask, decision);
    cli.write(ClaudePermissions.answer(requestId, waitingOn.ask, decision));
    for (const [otherId, other] of asked) {
      const granted = tabGrants.grantedAnswer(otherId, other.ask);
      if (!granted) continue;
      asked.delete(otherId);
      cli.write(granted);
    }
    showPermissions();
    return true;
  }

  // Writes a message (its content; see messageLine) to claude, with the ID id.
  function write(id: string, content: MessageContent) {
    untaken.add(id);
    cli.write(messageLine(id, content));
  }

  // Stops what claude is answering, and any command it's running, as Esc does in
  // Claude Code. claude ends its turn with an error, which answerOf takes for the stop.
  // A stop asked for before claude has started on the message holds for it: claude
  // starts the turn and ends it at once. One that reaches claude after its turn has
  // ended does nothing.
  function interrupt() {
    if (ending) return;
    steps.stop();
    cli.write(interruptRequest(false));
  }

  function control(request: Record<string, string>) {
    if (!ending) cli.write(controlLine(crypto.randomUUID(), request));
  }

  function useSkills(folders: string[]) {
    if (ending) return;
    for (const request of SessionSkills.requests(folders)) cli.write(controlLine(crypto.randomUUID(), request));
  }

  function end() {
    if (ending) return;
    cli.write(interruptRequest(true));
    for (const each of waiting.splice(0)) deliver(each.from, each.id, each.run, { stopped: true }, true);
    close();
    finishRun({ stopped: true, title, steps: steps.take() });
  }

  cli.on('stdout', (chunk) => {
    const lines = (partial + chunk).split('\n');
    partial = lines.pop() ?? '';
    lines.forEach(read);
    awaitTurn();
    tellBusy();
  });
  cli.on('stderr', (chunk) => {
    stderr = (stderr + chunk).slice(-MAX_STDERR);
  });
  cli.on('error', (error) => {
    gone(error.code === 'ENOENT' ? 'Could not find the claude command. Is Claude Code installed?' : error.message);
  });
  // Ended without answering, claude says why on stderr, if anything; how it ended says
  // the rest, such as when it exits at once, printing nothing.
  cli.on('close', (code, signal) => {
    read(partial);
    const how = code === null ? `was ended by ${signal}` : `exited with code ${code}`;
    gone(stderr.trim() || `claude ${how} without replying.`);
    markClosed();
  });
  return claude;
}

// Has the chat of the tab numbered tabId's claude answer a message (prompt), with any
// files attached to it (their paths on disk; images go inside the message, see
// Attachments.messageContent in attachments.main.ts), in the given permission mode, in a
// run with the page's ID runId (see runs above). What comes of it goes to the page
// (sender), as launchClaude says.
//
// The chat's claude takes the message when it works in the session the chat goes on in
// (sessionId, the session of the chat's last answer) and the chat's folder (cwd).
// Otherwise another starts for it, and the one before it ends: for the chat's first
// message, for a fork's first, which starts the fork's own session (forkFrom; see
// ClaudeSession.args in claudeSession.main.ts), and once the chat's claude has been
// closed or has failed. A fork's first message also tells its Claude about the folders
// its conversation worked in before (formerFolders; see ClaudeSession.forkedFolderNote in
// claudeSession.main.ts). The prompt goes in on stdin, so no shell or quoting is
// involved.
async function askClaude(
  sender: WebContents,
  runId: string,
  tabId: number,
  prompt: string,
  sessionId: string | null,
  forkFrom: ForkPoint | null,
  permissionMode: PermissionMode,
  files: string[] = [],
  cwd: string | undefined = undefined,
  formerFolders: string[] = [],
): Promise<void> {
  const run = newRun(tabId);
  runs.set(runId, run);
  const fail = (error: string) => deliver(sender, runId, run, { error }, true);
  if (!PERMISSION_MODES.includes(permissionMode)) return fail(`The app doesn't know the permission mode "${permissionMode}".`);
  if (!Attachments.filesAreValid(files)) return fail("The app couldn't tell which files were attached.");
  // Checked first, as claude given a folder that's gone fails as if it weren't installed.
  const problem = cwd === undefined ? undefined : await folderProblem(cwd);
  if (problem) return fail(problem);
  let content: MessageContent;
  try {
    content = await Attachments.messageContent(prompt, await Attachments.stage(files));
    // A fork's first message tells its Claude where it works now (see
    // ClaudeSession.withForkNote).
    if (forkFrom && !sessionId) content = ClaudeSession.withForkNote(content, prompt, ClaudeSession.forkedFolderNote(cwd, formerFolders));
    // Made now, so files on a message steered in later can be read in this run too.
    await fs.promises.mkdir(Attachments.FOLDER, { recursive: true });
  } catch (error) {
    return fail((error as Error).message);
  }
  // Its tab may have been deleted meanwhile (see SessionStore.onChatDeleted), and then
  // claude isn't asked at all; nor when you've stopped the run already, which ends there.
  if (runs.get(runId) !== run) return undefined;
  if (run.stopping) return deliver(sender, runId, run, { stopped: true }, true);
  let claude = claudes.get(tabId);
  if (claude && !claude.takes(sessionId, cwd)) {
    claude.end();
    claude = undefined;
  }
  if (!claude) {
    claude = launchClaude(tabId, sender, cwd, permissionMode, sessionId, forkFrom);
    claudes.set(tabId, claude);
  }
  claude.ask(sender, runId, run, content, permissionMode);
}

// Steers a message, with any files attached to it, into the run with the ID runId while
// claude works on it (see askClaude), and resolves with {} once it's on its way, or
// { error } when it couldn't go: the run has ended, or a file couldn't be attached.
// messageId is the page's ID for the message.
async function steerClaude(runId: string, messageId: string, prompt: string, files: string[] = []): Promise<SendResult> {
  const finished = "Claude finished before the message could join its turn, so it's sent next instead.";
  if (!runs.get(runId)?.steer) return { error: finished };
  if (typeof messageId !== 'string' || !UUID.test(messageId)) return { error: "The app couldn't tell which message to steer." };
  if (!Attachments.filesAreValid(files)) return { error: "The app couldn't tell which files were attached." };
  let content: MessageContent;
  try {
    content = await Attachments.messageContent(prompt, await Attachments.stage(files));
  } catch (error) {
    return { error: (error as Error).message };
  }
  // The run may have ended while the files were copied.
  const run = runs.get(runId);
  if (!run?.steer) return { error: finished };
  run.steer(messageId, content);
  return {};
}

// An answer is the page's for good once its tab's conversation is saved with it, under
// its ID (answerId): the run forgets it then, and the answers before it, which the page
// had first, including any it left out of the conversation. A finished run is forgotten
// once its last answer is saved.
SessionStore.onChatSaved((tabId, chat) => {
  const saved = new Set((chat?.messages ?? []).map((message) => message?.answerId).filter(Boolean));
  for (const [runId, run] of runs) {
    if (run.tabId !== tabId) continue;
    const last = run.answers.findLastIndex((answer) => saved.has(answer.id));
    if (last >= 0) run.answers.splice(0, last + 1);
    if (run.finished && run.answers.length === 0) runs.delete(runId);
  }
});

// A chat saved with other skills installed in its session than before has its skills
// folder's links made to match (see SessionSkills in lib/sessionSkills.main.ts), and its
// claude, if one is running, loads or drops the skills at once, and is given their folders
// to read.
SessionStore.onChatSaved((tabId, chat) => {
  const skills = skillsFolderOf(tabId);
  if (SessionSkills.sync(skills, chat?.skills)) claudes.get(tabId)?.useSkills(SessionSkills.linked(skills));
});

// Deleting a tab, or a project with it, ends the tab's claude, and its run if it's still
// working, rather than leave claude editing files and running commands for no one (see
// end in launchClaude), and its runs are forgotten, as is what you allowed for its
// session. Its skills folder goes too, once its claude, which watches it, has ended,
// though not the skills linked into it.
SessionStore.onChatDeleted((tabId) => {
  const claude = claudes.get(tabId);
  claude?.end();
  for (const [runId, run] of runs) {
    if (run.tabId === tabId) runs.delete(runId);
  }
  grants.delete(tabId);
  void (claude?.closed ?? Promise.resolve()).then(() => SessionSkills.remove(skillsFolderOf(tabId)));
});

// Starts a run (see askClaude) and resolves with {} once it's on its way, or with
// { error } when the page asked for it in a way that can't be one. cwd is null from a
// session that isn't in a project: then claude starts where the app did. forkFrom is
// null, or missing, from a session that isn't a fork waiting for its first message, and
// formerFolders empty, or missing, from one that isn't a fork in a worktree of its own.
Bridge.handle('claude:ask', (event, { runId, tabId, prompt, sessionId, forkFrom, permissionMode, files, cwd, formerFolders }) => {
  if (typeof runId !== 'string' || !UUID.test(runId) || runs.has(runId)) return { error: "The app couldn't tell which run this is." };
  if (!SessionStore.isTabId(tabId)) return { error: "The app couldn't tell which tab the message is in." };
  if (forkFrom != null && !isForkPoint(forkFrom)) return { error: "The app couldn't tell where the session was forked from." };
  const former = formerFolders ?? [];
  if (!Array.isArray(former) || !former.every((folder) => typeof folder === 'string' && path.isAbsolute(folder))) {
    return { error: "The app couldn't tell which folders the session was forked from." };
  }
  askClaude(event.sender, runId, tabId, prompt, sessionId, forkFrom ?? null, permissionMode, files, cwd ?? undefined, former);
  return {};
});
Bridge.handle('claude:steer', (_event, { runId, messageId, prompt, files }) => steerClaude(runId, messageId, prompt, files));

// Stops what the run with the ID runId is answering (see interrupt in launchClaude), and
// resolves with {} once claude has been asked, or with { error } when the run has
// ended. A run that hasn't started claude yet ends without starting it.
Bridge.handle('claude:stop', (_event, runId) => {
  const run = runs.get(runId);
  if (!run || run.finished) return { error: 'Claude had already finished.' };
  run.stopping = true;
  run.interrupt?.();
  return {};
});

// Gives claude your answer (decision) to its permission request with the ID requestId
// in the run with the ID runId (see answerPermission in launchClaude), and resolves with {}
// once it's on its way, or with { error } when claude no longer waits on it: it has
// dropped it, as when you stopped Claude, or the run has ended.
Bridge.handle('claude:answer-permission', (_event, { runId, requestId, decision }) => {
  if (!ClaudePermissions.DECISIONS.includes(decision)) return { error: `The app doesn't know the answer "${decision}".` };
  const answered = runs.get(runId)?.answerPermission?.(requestId, decision) ?? false;
  return answered ? {} : { error: 'Claude no longer waits on this.' };
});

// An ID claude gives a subagent's task, as the page sends it back.
const CLAUDE_ID = /^[\w-]{1,128}$/;

// Stops a subagent of the run with the ID runId, by its task's ID (taskId), as Stop
// agent does in the Claude Code extension for VS Code, and resolves with {} once the
// chat's claude has been asked, or with { error } when it has ended. One that works in
// the background goes on after its run, so this asks the chat's claude, whose it is.
Bridge.handle('claude:stop-agent', (_event, { runId, taskId }) => {
  if (typeof taskId !== 'string' || !CLAUDE_ID.test(taskId)) return { error: "The app couldn't tell which agent to stop." };
  const run = runs.get(runId);
  const claude = run && claudes.get(run.tabId);
  if (!claude) return { error: 'Claude had already finished.' };
  claude.control({ subtype: 'stop_task', task_id: taskId });
  return {};
});

// Reads the end of what a command in the background has printed (see TaskOutput), by
// its task's ID (taskId), from the claude of the tab numbered tabId, which ran it
// whichever answer started it: claude reads it from the file the command writes to,
// without asking the model, while the command runs and after it has ended, until claude
// itself ends.
Bridge.handle('claude:task-output', async (_event, { tabId, taskId }) => {
  if (typeof taskId !== 'string' || !CLAUDE_ID.test(taskId)) return { error: "The app couldn't tell which command to read." };
  const claude = claudes.get(tabId);
  if (!claude) return { error: 'The claude that ran the command has ended.' };
  return claude.taskOutput(taskId);
});

// Stops a command in the background, by its task's ID (taskId), as Stop agent stops a
// subagent, through the claude of the tab numbered tabId, which runs it whichever answer
// started it. Resolves with {} once claude has been asked, or with { error } when it has
// ended, and the command with it.
Bridge.handle('claude:stop-task', (_event, { tabId, taskId }) => {
  if (typeof taskId !== 'string' || !CLAUDE_ID.test(taskId)) return { error: "The app couldn't tell which command to stop." };
  const claude = claudes.get(tabId);
  if (!claude) return { error: 'The claude that ran the command has ended.' };
  claude.control({ subtype: 'stop_task', task_id: taskId });
  return {};
});

// Says what a rollback would do to the files Claude changed (see RollbackFiles and
// RollbackPreview in src/lib/bridge.ts), from a dry run of putting them back (see
// RewindFiles.rewind in lib/rewindFiles.main.ts), which changes nothing. cwd is null
// for a session in no project, whose claude worked where the app started.
Bridge.handle('claude:preview-rollback', async (_event, { sessionId, messageId, cwd }) => {
  if (cwd !== null && (await folderProblem(cwd))) return { unavailable: "the session's folder isn't there any more" };
  const rewind = await RewindFiles.rewind({ sessionId, messageId, cwd: cwd ?? undefined, dryRun: true });
  return RewindFiles.previewOf(rewind, cwd ?? process.cwd());
});

// How long a rollback waits for the tab's claude to exit once it's ended: a moment,
// once it has stopped what it runs in the background.
const EXIT_MS = 10_000;

// Rolls the chat of the tab numbered tabId back (see RollbackRequest in
// src/lib/bridge.ts), and resolves with {} once the page can drop the exchange and what
// came after it, or with { error } when nothing was rolled back. Not while Claude works.
// The tab's claude ends first, with any command or subagent it runs in the background,
// so nothing it does later lands in the conversation rolled back or changes the files
// put back; the chat's next message starts another, on the conversation as it was
// before the exchange. Then the files go back as they were, when restoreFiles asks (see
// RewindFiles.rewind in lib/rewindFiles.main.ts), and the tab's runs are forgotten, so a
// chat that starts over doesn't take up the answers rolled back.
Bridge.handle('claude:rollback', async (_event, { tabId, sessionId, messageId, cwd, restoreFiles }) => {
  if (!SessionStore.isTabId(tabId)) return { error: "The app couldn't tell which tab to roll back." };
  if ([...runs.values()].some((run) => run.tabId === tabId && !run.finished)) {
    return { error: 'The agent is working. Stop it before rolling back.' };
  }
  if (restoreFiles) {
    if (typeof sessionId !== 'string') return { error: "The app couldn't tell which session's files to put back." };
    const problem = cwd === null ? undefined : await folderProblem(cwd);
    if (problem) return { error: problem };
  }
  const claude = claudes.get(tabId);
  if (claude) {
    claude.end();
    const exited = await Promise.race([claude.closed.then(() => true), sleep(EXIT_MS, false)]);
    if (!exited) return { error: "Claude didn't stop in time, so nothing was rolled back. Try again." };
  }
  if (restoreFiles && typeof sessionId === 'string') {
    const rewind = await RewindFiles.rewind({ sessionId, messageId, cwd: cwd ?? undefined, dryRun: false });
    if (rewind.error !== undefined) return { error: `The files couldn't be put back, so nothing was rolled back: ${rewind.error}` };
  }
  for (const [runId, run] of runs) {
    if (run.tabId === tabId) runs.delete(runId);
  }
  return {};
});

// Tells the page, as run events in the order they'd have come, all it may not have of
// the runs of the tab numbered tabId: for each, { type: 'run', runId, finished,
// stopping, turnStartedAt, steps, permissions, answers }, with its answers that the
// tab's conversation hasn't been saved with, and for one still working, whether you've
// stopped it, when claude started on what it's answering now, its steps on that so far
// and what it waits on you to allow or deny; then { type: 'background', call } for each
// subagent the tab's claude runs in the background of an answer it has given; then
// { type: 'busy', busy }, whether it has work under way; and then { type: 'followed' },
// after the last.
Bridge.handle('claude:follow', (event, tabId) => {
  for (const [runId, run] of runs) {
    if (run.tabId !== tabId) continue;
    const { finished, stopping, turnStartedAt, steps, permissions, answers } = run;
    tell(event.sender, tabId, { type: 'run', runId, finished, stopping, turnStartedAt, steps, permissions, answers });
  }
  for (const call of claudes.get(tabId)?.inBackground() ?? []) tell(event.sender, tabId, { type: 'background', call });
  tell(event.sender, tabId, { type: 'busy', busy: claudes.get(tabId)?.busy() ?? false });
  tell(event.sender, tabId, { type: 'followed' });
});

// The numbers of the tabs with a run the main process still keeps: one still working,
// or one whose last answer hasn't been saved with the tab's conversation yet.
Bridge.handle('claude:running-tabs', () => [...new Set([...runs.values()].map((run) => run.tabId))]);
