// Runs in the main process (see the top of main.ts): what each chat beside it
// (ClaudeInput.tsx) asks of claude through window.claude (see preload.ts): the runs it asks
// for, the messages it steers into them, stopping them, and rolling the chat back. Each
// chat's runs go to the claude it works with, kept from one message to the next (see
// TabClaude in lib/tabClaude.main.ts), and each run is kept until the page has saved its
// answers (see Run in lib/run.main.ts).
import fs from 'node:fs';
import path from 'node:path';
import type { WebContents } from 'electron';
import type { ForkPoint, PermissionMode, SendResult } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge.main.ts';
import { SessionStore } from '../../lib/sessionStore.main.ts';
import { Attachments, type MessageContent } from './attachments.main.ts';
import { ClaudePermissions } from './claudePermissions.main.ts';
import { ClaudeSession } from './claudeSession.main.ts';
import { RewindFiles } from './lib/rewindFiles.main.ts';
import { Run } from './lib/run.main.ts';
import { SessionSkills } from './lib/sessionSkills.main.ts';
import { TabClaude } from './lib/tabClaude.main.ts';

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

// An ID claude gives a subagent's task, as the page sends it back.
const CLAUDE_ID = /^[\w-]{1,128}$/;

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

// Has the chat of the tab numbered tabId's claude answer a message (prompt), with any
// files attached to it (their paths on disk; images go inside the message, see
// Attachments.messageContent in attachments.main.ts), in the given permission mode, in a
// run with the page's ID runId (see Run). What comes of it goes to the page (sender), as
// TabClaude says.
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
  const run = Run.start(runId, tabId);
  const fail = (error: string) => run.finish(sender, { error });
  if (!PERMISSION_MODES.includes(permissionMode)) return fail(`The app doesn't know the permission mode "${permissionMode}".`);
  if (!Attachments.filesAreValid(files)) return fail("The app couldn't tell which files were attached.");
  // Checked first, as claude given a folder that's gone fails as if it weren't installed.
  const problem = cwd === undefined ? undefined : await ClaudeSession.folderProblem(cwd);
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
  if (run.forgotten()) return undefined;
  if (run.stopping) return run.finish(sender, { stopped: true });
  let claude = TabClaude.of(tabId);
  if (!claude?.takes(sessionId, cwd)) {
    claude?.end();
    claude = TabClaude.launch(tabId, sender, cwd, permissionMode, sessionId, forkFrom);
  }
  claude.ask(sender, run, content, permissionMode);
}

// Steers a message, with any files attached to it, into the run with the ID runId while
// claude works on it (see askClaude), and resolves with {} once it's on its way, or
// { error } when it couldn't go: the run has ended, or a file couldn't be attached.
// messageId is the page's ID for the message.
async function steerClaude(runId: string, messageId: string, prompt: string, files: string[] = []): Promise<SendResult> {
  const finished = "Claude finished before the message could join its turn, so it's sent next instead.";
  if (!Run.of(runId)?.canSteer()) return { error: finished };
  if (typeof messageId !== 'string' || !UUID.test(messageId)) return { error: "The app couldn't tell which message to steer." };
  if (!Attachments.filesAreValid(files)) return { error: "The app couldn't tell which files were attached." };
  let content: MessageContent;
  try {
    content = await Attachments.messageContent(prompt, await Attachments.stage(files));
  } catch (error) {
    return { error: (error as Error).message };
  }
  // The run may have ended while the files were copied.
  if (!Run.of(runId)?.steer(messageId, content)) return { error: finished };
  return {};
}

// A tab's conversation saved with an answer has it for good, so its run forgets it (see
// Run.forgetSaved).
SessionStore.onChatSaved((tabId, chat) => Run.forgetSaved(tabId, chat));

// A chat saved with other skills installed in its session than before has its skills
// folder's links made to match (see SessionSkills in lib/sessionSkills.main.ts), and its
// claude, if one is running, loads or drops the skills at once, and is given their folders
// to read.
SessionStore.onChatSaved((tabId, chat) => {
  const skills = TabClaude.skillsFolder(tabId);
  if (SessionSkills.sync(skills, chat?.skills)) TabClaude.of(tabId)?.useSkills(SessionSkills.linked(skills));
});

// Deleting a tab, or a project with it, ends the tab's claude, and its run if it's still
// working, rather than leave claude editing files and running commands for no one (see
// TabClaude.end), and its runs are forgotten, as is what you allowed for its session.
// Its skills folder goes too, once its claude, which watches it, has ended, though not
// the skills linked into it.
SessionStore.onChatDeleted((tabId) => {
  const claude = TabClaude.of(tabId);
  claude?.end();
  Run.forgetTab(tabId);
  ClaudePermissions.forgetTab(tabId);
  void (claude?.closed ?? Promise.resolve()).then(() => SessionSkills.remove(TabClaude.skillsFolder(tabId)));
});

// Starts a run (see askClaude) and resolves with {} once it's on its way, or with
// { error } when the page asked for it in a way that can't be one. cwd is null from a
// session that isn't in a project: then claude starts where the app did. forkFrom is
// null, or missing, from a session that isn't a fork waiting for its first message, and
// formerFolders empty, or missing, from one that isn't a fork in a worktree of its own.
Bridge.handle('claude:ask', (event, { runId, tabId, prompt, sessionId, forkFrom, permissionMode, files, cwd, formerFolders }) => {
  if (typeof runId !== 'string' || !UUID.test(runId) || Run.of(runId)) return { error: "The app couldn't tell which run this is." };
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

// Stops what the run with the ID runId is answering (see Run.stop), and resolves with {}
// once claude has been asked, or with { error } when the run has ended. A run that hasn't
// started claude yet ends without starting it.
Bridge.handle('claude:stop', (_event, runId) => (Run.of(runId)?.stop() ? {} : { error: 'Claude had already finished.' }));

// Gives claude your answer (decision) to its permission request with the ID requestId
// in the run with the ID runId (see Run.answerPermission), and resolves with {} once it's
// on its way, or with { error } when claude no longer waits on it: it has dropped it, as
// when you stopped Claude, or the run has ended.
Bridge.handle('claude:answer-permission', (_event, { runId, requestId, decision }) => {
  if (!ClaudePermissions.DECISIONS.includes(decision)) return { error: `The app doesn't know the answer "${decision}".` };
  const answered = Run.of(runId)?.answerPermission(requestId, decision) ?? false;
  return answered ? {} : { error: 'Claude no longer waits on this.' };
});

// Stops a subagent of the run with the ID runId, by its task's ID (taskId), as Stop agent
// does in the Claude Code extension for VS Code, and resolves with {} once the chat's
// claude has been asked, or with { error } when it has ended. One that works in the
// background goes on after its run, so this asks the chat's claude, whose it is.
Bridge.handle('claude:stop-agent', (_event, { runId, taskId }) => {
  if (typeof taskId !== 'string' || !CLAUDE_ID.test(taskId)) return { error: "The app couldn't tell which agent to stop." };
  const run = Run.of(runId);
  const claude = run && TabClaude.of(run.tabId);
  if (!claude) return { error: 'Claude had already finished.' };
  claude.stopTask(taskId);
  return {};
});

// Reads the end of what a command in the background has printed (see TaskOutput), by
// its task's ID (taskId), from the claude of the tab numbered tabId, which ran it
// whichever answer started it: claude reads it from the file the command writes to,
// without asking the model, while the command runs and after it has ended, until claude
// itself ends.
Bridge.handle('claude:task-output', async (_event, { tabId, taskId }) => {
  if (typeof taskId !== 'string' || !CLAUDE_ID.test(taskId)) return { error: "The app couldn't tell which command to read." };
  const claude = TabClaude.of(tabId);
  if (!claude) return { error: 'The claude that ran the command has ended.' };
  return claude.taskOutput(taskId);
});

// Stops a command in the background, by its task's ID (taskId), as Stop agent stops a
// subagent, through the claude of the tab numbered tabId, which runs it whichever answer
// started it. Resolves with {} once claude has been asked, or with { error } when it has
// ended, and the command with it.
Bridge.handle('claude:stop-task', (_event, { tabId, taskId }) => {
  if (typeof taskId !== 'string' || !CLAUDE_ID.test(taskId)) return { error: "The app couldn't tell which command to stop." };
  const claude = TabClaude.of(tabId);
  if (!claude) return { error: 'The claude that ran the command has ended.' };
  claude.stopTask(taskId);
  return {};
});

// Says what a rollback would do to the files Claude changed (see RollbackFiles and
// RollbackPreview in src/lib/bridge.ts), from a dry run of putting them back (see
// RewindFiles.rewind in lib/rewindFiles.main.ts), which changes nothing. cwd is null
// for a session in no project, whose claude worked where the app started.
Bridge.handle('claude:preview-rollback', async (_event, { sessionId, messageId, cwd }) => {
  if (cwd !== null && (await ClaudeSession.folderProblem(cwd))) return { unavailable: "the session's folder isn't there any more" };
  const rewind = await RewindFiles.rewind({ sessionId, messageId, cwd: cwd ?? undefined, dryRun: true });
  return RewindFiles.previewOf(rewind, cwd ?? process.cwd());
});

// Rolls the chat of the tab numbered tabId back (see RollbackRequest in
// src/lib/bridge.ts), and resolves with {} once the page can drop the exchange and what
// came after it, or with { error } when nothing was rolled back. Not while Claude works.
// The tab's claude ends first, with any command or subagent it runs in the background,
// so nothing it does later lands in the conversation rolled back or changes the files
// put back (see TabClaude.exit); the chat's next message starts another, on the
// conversation as it was before the exchange. Then the files go back as they were, when
// restoreFiles asks (see RewindFiles.rewind in lib/rewindFiles.main.ts), and the tab's
// runs are forgotten, so a chat that starts over doesn't take up the answers rolled back.
Bridge.handle('claude:rollback', async (_event, { tabId, sessionId, messageId, cwd, restoreFiles }) => {
  if (!SessionStore.isTabId(tabId)) return { error: "The app couldn't tell which tab to roll back." };
  if (Run.working(tabId)) return { error: 'The agent is working. Stop it before rolling back.' };
  if (restoreFiles) {
    if (typeof sessionId !== 'string') return { error: "The app couldn't tell which session's files to put back." };
    const problem = cwd === null ? undefined : await ClaudeSession.folderProblem(cwd);
    if (problem) return { error: problem };
  }
  const claude = TabClaude.of(tabId);
  if (claude && !(await claude.exit())) return { error: "Claude didn't stop in time, so nothing was rolled back. Try again." };
  if (restoreFiles && typeof sessionId === 'string') {
    const rewind = await RewindFiles.rewind({ sessionId, messageId, cwd: cwd ?? undefined, dryRun: false });
    if (rewind.error !== undefined) return { error: `The files couldn't be put back, so nothing was rolled back: ${rewind.error}` };
  }
  Run.forgetTab(tabId);
  return {};
});

// Tells the page, as run events in the order they'd have come, all it may not have of
// the runs of the tab numbered tabId: for each, { type: 'run', runId, finished,
// stopping, turnStartedAt, steps, permissions, answers } (see Run.tellAll); then
// { type: 'background', call } for each subagent the tab's claude runs in the background
// of an answer it has given; then { type: 'busy', busy }, whether it has work under way;
// and then { type: 'followed' }, after the last.
Bridge.handle('claude:follow', (event, tabId) => {
  for (const run of Run.ofTab(tabId)) run.tellAll(event.sender);
  const claude = TabClaude.of(tabId);
  for (const call of claude?.inBackground() ?? []) Run.tell(event.sender, tabId, { type: 'background', call });
  Run.tell(event.sender, tabId, { type: 'busy', busy: claude?.busy() ?? false });
  Run.tell(event.sender, tabId, { type: 'followed' });
});

// The numbers of the tabs with a run the main process still keeps: one still working,
// or one whose last answer hasn't been saved with the tab's conversation yet.
Bridge.handle('claude:running-tabs', () => Run.tabs());
