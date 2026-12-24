// Runs in the main process (see the top of main.ts): the runs that each chat beside it
// (ClaudeInput.tsx) asks for through window.claude (see preload.ts), the messages it steers
// into them, and stopping them, which the claude the chat works with from one message to
// the next answers (see TabClaude, in lib/tab-claude/tabClaude.main.ts).
import fs from 'node:fs';
import path from 'node:path';
import type { WebContents } from 'electron';
import type { ForkPoint, ModelPick, PermissionMode, SendResult } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import type { HostConnection } from '../../lib/host-connection/hostConnection.main.ts';
import { HostConnections } from '../../lib/host-connections/hostConnections.main.ts';
import { Attachments, type MessageContent } from './lib/attachments/attachments.main.ts';
import { ClaudePermissions } from './claudePermissions.main.ts';
import { ClaudeSession } from './claudeSession.main.ts';
import { AskedQuestions } from './lib/askedQuestions.main.ts';
import { ClaudeRuns } from './lib/claudeRuns.main.ts';
import { ModelPicks } from './lib/modelPicks.main.ts';
import { ReportedArtifacts } from './lib/reportedArtifacts.main.ts';
import { RewindFiles } from './lib/rewindFiles.main.ts';
import { SessionSkills } from './lib/session-skills/sessionSkills.main.ts';
import { TabClaude } from './lib/tab-claude/tabClaude.main.ts';
import { SessionStore } from '../../lib/sessionStore.main.ts';
import type { Run } from './lib/interfaces/Run.main.ts';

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
// in TabClaude).
//
// A run is kept here as well as told to the page, so that a chat that starts over
// while it works, as when the page reloads or a change to the chat's code is hot-reloaded
// under npm run dev, takes it up where it is (see 'claude:replay-runs' below), and no
// answer is lost on the way. So a chat going away doesn't stop its run: only its tab
// being deleted does.
const runs = new Map<string, Run>();

// Has the claude of the tab with the ID tabId answer a message (prompt) in its chat, with
// any files attached to it (their paths on disk; images go inside the message, see
// Attachments.messageContent in attachments.main.ts), in the given permission mode, with
// the model and effort level picked (pick), in a run with the page's ID runId (see runs
// above). What comes of it goes to the page (sender), as TabClaude says.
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
//
// A chat whose session is on a host has its claude run there, through the app's
// connection to the host (host; see TabClaude), in its project's folder there, which the
// host server checks as it starts claude. claude there can't read files on the local
// machine, so only images go with its messages (see Attachments.hostMessageContent).
async function askClaude(
  sender: WebContents,
  runId: string,
  tabId: number,
  prompt: string,
  sessionId: string | null,
  forkFrom: ForkPoint | null,
  permissionMode: PermissionMode,
  pick: ModelPick,
  files: string[] = [],
  cwd: string | undefined = undefined,
  formerFolders: string[] = [],
  host: HostConnection | undefined = undefined,
): Promise<void> {
  const run = ClaudeRuns.newRun(runId, tabId);
  runs.set(runId, run);
  const fail = (error: string) => ClaudeRuns.deliver(sender, runId, run, { error }, true);
  if (!PERMISSION_MODES.includes(permissionMode)) return fail(`The app doesn't know the permission mode "${permissionMode}".`);
  if (!Attachments.filesAreValid(files)) return fail("The app couldn't tell which files were attached.");
  if (host && cwd === undefined) return fail(`The app couldn't tell which folder on ${host.host.name} the session is in.`);
  // Checked first, as claude given a folder that's gone fails as if it weren't installed.
  const problem = cwd === undefined || host ? undefined : await ClaudeSession.folderProblem(cwd);
  if (problem) return fail(problem);
  let content: MessageContent;
  try {
    content = await messageContent(prompt, files, host !== undefined);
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
  if (run.stopping) return ClaudeRuns.deliver(sender, runId, run, { stopped: true }, true);
  let claude = TabClaude.of(tabId);
  if (claude && !claude.takes(sessionId, cwd, host)) {
    claude.end();
    claude = undefined;
  }
  claude ??= TabClaude.start(tabId, sender, cwd, host, permissionMode, pick, sessionId, forkFrom, (adoptedId, adopted) => runs.set(adoptedId, adopted));
  claude.ask(sender, runId, run, content, permissionMode, pick);
}

// What a message (prompt) with the files attached to it (their paths on disk) says to
// claude, once the files are copied for it (see Attachments.stage): to the claude on the
// local machine, as Attachments.messageContent puts it, and to one on a host (onHost), as
// Attachments.hostMessageContent does. Rejects with what went wrong, such as a file that
// has gone.
async function messageContent(prompt: string, files: string[], onHost: boolean) {
  const copies = await Attachments.stage(files);
  return onHost ? Attachments.hostMessageContent(prompt, copies) : Attachments.messageContent(prompt, copies);
}

// Steers a message, with any files attached to it, into the run with the ID runId while
// claude works on it (see askClaude), and resolves with {} once it's on its way, or
// { error } when it couldn't go: the run has ended, or a file couldn't be attached.
// messageId is the page's ID for the message.
async function steerClaude(runId: string, messageId: string, prompt: string, files: string[] = []): Promise<SendResult> {
  const finished = "Claude finished before the message could join its turn, so it's sent next instead.";
  const steered = runs.get(runId);
  if (!steered?.steer) return { error: finished };
  if (typeof messageId !== 'string' || !UUID.test(messageId)) return { error: "The app couldn't tell which message to steer." };
  if (!Attachments.filesAreValid(files)) return { error: "The app couldn't tell which files were attached." };
  let content: MessageContent;
  try {
    content = await messageContent(prompt, files, TabClaude.of(steered.tabId)?.onHost() ?? false);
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
// folder's links made to match (see SessionSkills in
// lib/session-skills/sessionSkills.main.ts), and its claude, if one is running, loads or
// drops the skills at once, and is given their folders to read.
SessionStore.onChatSaved((tabId, chat) => {
  const skills = TabClaude.skillsFolderOf(tabId);
  if (SessionSkills.sync(skills, chat?.skills)) TabClaude.of(tabId)?.reloadSkills(SessionSkills.linked(skills));
});

// Deleting a tab, or a project with it, ends the tab's claude, and its run if it's still
// working, rather than leave claude editing files and running commands for no one (see
// end in TabClaude), and its runs are forgotten, as are what you allowed for its session
// and what Claude reported it made in it. Its skills folder goes too, once its claude,
// which watches it, has ended, though not the skills linked into it.
SessionStore.onChatDeleted((tabId) => {
  const claude = TabClaude.of(tabId);
  claude?.end();
  for (const [runId, run] of runs) {
    if (run.tabId === tabId) runs.delete(runId);
  }
  TabClaude.forgetGrants(tabId);
  ReportedArtifacts.forget(tabId);
  void (claude?.closed ?? Promise.resolve()).then(() => SessionSkills.remove(TabClaude.skillsFolderOf(tabId)));
});

// Starts a run (see askClaude) and resolves with {} once it's on its way, or with
// { error } when the page asked for it in a way that can't be one. cwd is null from a
// session that isn't in a project: then claude starts where the app did. forkFrom is
// null, or missing, from a session that isn't a fork waiting for its first message, and
// formerFolders empty, or missing, from one that isn't a fork in a worktree of its own.
// hostId is the ID of the host the session is on, and null, or missing, from one on
// the local machine. pick is missing from a page that doesn't know of picking a model,
// which leaves both to Claude Code's settings.
Bridge.handle('claude:ask', (event, { runId, tabId, prompt, sessionId, forkFrom, permissionMode, pick, files, cwd, formerFolders, hostId }) => {
  if (typeof runId !== 'string' || !UUID.test(runId) || runs.has(runId)) return { error: "The app couldn't tell which run this is." };
  if (!SessionStore.isTabId(tabId)) return { error: "The app couldn't tell which session the message is in." };
  if (forkFrom != null && !isForkPoint(forkFrom)) return { error: "The app couldn't tell where the session was forked from." };
  const picked = pick ?? ModelPicks.NONE;
  const unknownPick = ModelPicks.problemWith(picked);
  if (unknownPick) return { error: unknownPick };
  const former = formerFolders ?? [];
  if (!Array.isArray(former) || !former.every((folder) => typeof folder === 'string' && path.isAbsolute(folder))) {
    return { error: "The app couldn't tell which folders the session was forked from." };
  }
  const host = hostId == null ? undefined : HostConnections.of(hostId);
  if (hostId != null && !host) return { error: "The app can't reach the container or host this session is on." };
  askClaude(event.sender, runId, tabId, prompt, sessionId, forkFrom ?? null, permissionMode, picked, files, cwd ?? undefined, former, host);
  return {};
});
Bridge.handle('claude:steer', (_event, { runId, messageId, prompt, files }) => steerClaude(runId, messageId, prompt, files));

// Stops what the run with the ID runId is answering (see interrupt in TabClaude), and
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
// in the run with the ID runId (see answerPermission in TabClaude), and resolves with {}
// once it's on its way, or with { error } when claude no longer waits on it: it has
// dropped it, as when you stopped Claude, or the run has ended.
Bridge.handle('claude:answer-permission', (_event, { runId, requestId, decision }) => {
  if (!ClaudePermissions.DECISIONS.includes(decision)) return { error: `The app doesn't know the answer "${decision}".` };
  const answered = runs.get(runId)?.answerPermission?.(requestId, decision) ?? false;
  return answered ? {} : { error: 'Claude no longer waits on this.' };
});

// Gives claude your answer to the questions it asks in its request with the ID requestId
// in the run with the ID runId (see answerQuestions in TabClaude): what you picked or
// typed for each question, or a reply of your own in place of them, checked first, as the
// page can't be trusted (see AskedQuestions.replyOf). Resolves with {} once it's on its
// way, or with { error } when claude no longer waits on it. Skipping them is denying
// the request ('claude:answer-permission').
Bridge.handle('claude:answer-questions', (_event, { runId, requestId, answers, reply }) => {
  const checked = AskedQuestions.replyOf(answers, reply);
  if (!checked) return { error: "The app couldn't read your answer." };
  const answered = runs.get(runId)?.answerQuestions?.(requestId, checked) ?? false;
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
  const claude = run && TabClaude.of(run.tabId);
  if (!claude) return { error: 'Claude had already finished.' };
  claude.stopTask(taskId);
  return {};
});

// Reads the end of what a command in the background has printed (see TaskOutput), by
// its task's ID (taskId), from the claude of the tab with the ID tabId, which ran it
// whichever answer started it: claude reads it from the file the command writes to,
// without asking the model, while the command runs and after it has ended, until claude
// itself ends.
Bridge.handle('claude:task-output', async (_event, { tabId, taskId }) => {
  if (typeof taskId !== 'string' || !CLAUDE_ID.test(taskId)) return { error: "The app couldn't tell which command to read." };
  const claude = TabClaude.of(tabId);
  if (!claude) return { error: 'The Claude Code process that ran the command has exited.' };
  return claude.taskOutput(taskId);
});

// Stops a command in the background, by its task's ID (taskId), as Stop agent stops a
// subagent, through the claude of the tab with the ID tabId, which runs it whichever
// answer started it. Resolves with {} once claude has been asked, or with { error } when
// it has ended, and the command with it.
Bridge.handle('claude:stop-task', (_event, { tabId, taskId }) => {
  if (typeof taskId !== 'string' || !CLAUDE_ID.test(taskId)) return { error: "The app couldn't tell which command to stop." };
  const claude = TabClaude.of(tabId);
  if (!claude) return { error: 'The Claude Code process that ran the command has exited.' };
  claude.stopTask(taskId);
  return {};
});

// Says what a rollback would do to the files Claude changed (see FileCheckpoint and
// RollbackPreview in src/lib/bridge.ts), from a dry run of restoring them (see
// RewindFiles.rewind in lib/rewindFiles.main.ts), which changes nothing. cwd is null
// for a session in no project, whose claude worked where the app started.
Bridge.handle('claude:preview-rollback', async (_event, { sessionId, messageId, cwd }) => {
  if (cwd !== null && (await ClaudeSession.folderProblem(cwd))) return { unavailable: "the session's folder isn't there any more" };
  const rewind = await RewindFiles.rewind({ sessionId, messageId, cwd: cwd ?? undefined, dryRun: true });
  return RewindFiles.previewOf(rewind, cwd ?? process.cwd());
});

// Rolls the chat of the tab with the ID tabId back (see RollbackRequest in
// src/lib/bridge.ts), and resolves with {} once the page can drop the turn and what came
// after it, or with { error } when nothing was rolled back. Not while Claude works. The
// tab's claude ends first, with any command or subagent it runs in the background, so
// nothing it does later lands in the conversation rolled back or changes the files
// restored (see TabClaude.exit); the chat's next message starts another, on the
// conversation as it was before the turn. Then the files are restored, when restoreFiles
// asks (see RewindFiles.rewind in lib/rewindFiles.main.ts), and the tab's runs are
// forgotten, so a chat that starts over doesn't take up the answers rolled back.
Bridge.handle('claude:rollback', async (_event, { tabId, sessionId, messageId, cwd, restoreFiles }) => {
  if (!SessionStore.isTabId(tabId)) return { error: "The app couldn't tell which session to roll back." };
  if ([...runs.values()].some((run) => run.tabId === tabId && !run.finished)) {
    return { error: 'Claude is working. Stop it before rolling back.' };
  }
  if (restoreFiles) {
    if (typeof sessionId !== 'string') return { error: "The app couldn't tell which session's files to restore." };
    const problem = cwd === null ? undefined : await ClaudeSession.folderProblem(cwd);
    if (problem) return { error: problem };
  }
  const claude = TabClaude.of(tabId);
  if (claude && !(await claude.exit())) return { error: "Claude didn't stop in time, so nothing was rolled back. Try again." };
  if (restoreFiles && typeof sessionId === 'string') {
    const rewind = await RewindFiles.rewind({ sessionId, messageId, cwd: cwd ?? undefined, dryRun: false });
    if (rewind.error !== undefined) return { error: `The files couldn't be restored, so nothing was rolled back: ${rewind.error}` };
  }
  for (const [runId, run] of runs) {
    if (run.tabId === tabId) runs.delete(runId);
  }
  return {};
});

// Tells the page, as run events in the order they'd have come, all it may not have of
// the runs of the tab with the ID tabId: for each, { type: 'run', runId, finished,
// stopping, turnStartedAt, steps, permissions, answers }, with its answers that the
// tab's conversation hasn't been saved with, and for one still working, whether you've
// stopped it, when claude started on what it's answering now, its steps on that so far
// and what it waits on you to allow or deny; then { type: 'background', call } for each
// subagent the tab's claude runs in the background of an answer it has given; then
// { type: 'artifact', artifact } for each thing Claude has reported it made in the chat
// since the app started (see ReportedArtifacts in lib/reportedArtifacts.main.ts); then
// { type: 'busy', busy }, whether it has work under way; and then { type: 'replayed' },
// after the last.
Bridge.handle('claude:replay-runs', (event, tabId) => {
  for (const [runId, run] of runs) {
    if (run.tabId !== tabId) continue;
    const { finished, stopping, turnStartedAt, steps, permissions, answers } = run;
    ClaudeRuns.tell(event.sender, tabId, { type: 'run', runId, finished, stopping, turnStartedAt, steps, permissions, answers });
  }
  for (const call of TabClaude.of(tabId)?.inBackground() ?? []) ClaudeRuns.tell(event.sender, tabId, { type: 'background', call });
  for (const artifact of ReportedArtifacts.of(tabId)) ClaudeRuns.tell(event.sender, tabId, { type: 'artifact', artifact });
  ClaudeRuns.tell(event.sender, tabId, { type: 'busy', busy: TabClaude.of(tabId)?.busy() ?? false });
  ClaudeRuns.tell(event.sender, tabId, { type: 'replayed' });
});

// The IDs of the tabs with a run the main process still keeps, one still working or
// one whose last answer hasn't been saved with the tab's conversation yet, and of those
// whose claude has other work under way, such as a command in the background (see
// TabClaude.busy): the chats Claude still works on, which a page that reloads takes up
// rather than says the app was closed on (see SessionStore.load). The first time a page
// asks, as the app opens, just after it has read its sessions, the claudes that the app left
// at work on hosts are taken up first (see TabClaude.takeUpLeft), so their chats are among
// them.
Bridge.handle('claude:running-tabs', (event) => {
  TabClaude.takeUpLeft(event.sender, HostConnections.of, (runId, run) => runs.set(runId, run));
  return [...new Set([...[...runs.values()].map((run) => run.tabId), ...TabClaude.busyTabs()])];
});
