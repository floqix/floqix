// Runs in the main process (see the top of main.ts): the runs that each chat beside it
// (ClaudeInput.tsx) asks for through window.claude (see preload.ts), the messages it steers
// into them, and stopping them, which the claude the chat works with from one message to
// the next answers (see TabClaude, in lib/tab-claude/tabClaude.main.ts).
import path from 'node:path';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { HostConnections } from '../../lib/host-connections/hostConnections.main.ts';
import { PermissionAnswers } from './lib/permissionAnswers.main.ts';
import { SessionGrants } from './lib/sessionGrants.main.ts';
import { ClaudeSession } from './lib/claudeSession.main.ts';
import { AskedQuestions } from './lib/askedQuestions.main.ts';
import { ChatRuns } from './lib/chatRuns.main.ts';
import { ClaudeRuns } from './lib/claudeRuns.main.ts';
import { MessageSending } from './lib/messageSending.main.ts';
import { ModelPicks } from './lib/modelPicks.main.ts';
import { PageIds } from './lib/pageIds.main.ts';
import { ReportedArtifacts } from './lib/reportedArtifacts.main.ts';
import { RewindFiles } from './lib/rewindFiles.main.ts';
import { SessionSkills } from './lib/session-skills/sessionSkills.main.ts';
import { TabClaude } from './lib/tab-claude/tabClaude.main.ts';
import { SessionStore } from '../../services/session-store/sessionStore.main.ts';

// A run forgets the answers its chat's conversation is saved with (see ChatRuns).
SessionStore.onChatSaved(ChatRuns.forgetSaved);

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
  ChatRuns.forgetTab(tabId);
  SessionGrants.forget(tabId);
  ReportedArtifacts.forget(tabId);
  void (claude?.closed ?? Promise.resolve()).then(() => SessionSkills.remove(TabClaude.skillsFolderOf(tabId)));
});

// Starts a run (see MessageSending.ask) and resolves with {} once it's on its way, or with
// { error } when the page asked for it in a way that can't be one. cwd is null from a
// session that isn't in a project: then claude starts where the app did. forkFrom is
// null, or missing, from a session that isn't a fork waiting for its first message, and
// formerFolders empty, or missing, from one that isn't a fork in a worktree of its own.
// hostId is the ID of the host the session is on, and null, or missing, from one on
// the local machine. pick is missing from a page that doesn't know of picking a model,
// which leaves both to Claude Code's settings.
Bridge.handle('claude:ask', (event, { runId, tabId, prompt, sessionId, forkFrom, permissionMode, pick, files, cwd, formerFolders, hostId }) => {
  if (!PageIds.isId(runId) || ChatRuns.get(runId)) return { error: "The app couldn't tell which run this is." };
  if (!SessionStore.isTabId(tabId)) return { error: "The app couldn't tell which session the message is in." };
  if (forkFrom != null && !PageIds.isForkPoint(forkFrom)) return { error: "The app couldn't tell where the session was forked from." };
  const picked = pick ?? ModelPicks.NONE;
  const unknownPick = ModelPicks.problemWith(picked);
  if (unknownPick) return { error: unknownPick };
  const former = formerFolders ?? [];
  if (!Array.isArray(former) || !former.every((folder) => typeof folder === 'string' && path.isAbsolute(folder))) {
    return { error: "The app couldn't tell which folders the session was forked from." };
  }
  const host = hostId == null ? undefined : HostConnections.of(hostId);
  if (hostId != null && !host) return { error: "The app can't reach the container or host this session is on." };
  void MessageSending.ask(event.sender, runId, tabId, prompt, sessionId, forkFrom ?? null, permissionMode, picked, files, cwd ?? undefined, former, host);
  return {};
});
Bridge.handle('claude:steer', (_event, { runId, messageId, prompt, files }) => MessageSending.steer(runId, messageId, prompt, files));

// Stops what the run with the ID runId is answering (see interrupt in TabClaude), and
// resolves with {} once claude has been asked, or with { error } when the run has
// ended. A run that hasn't started claude yet ends without starting it.
Bridge.handle('claude:stop', (_event, runId) => {
  const run = ChatRuns.get(runId);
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
  if (!PermissionAnswers.DECISIONS.includes(decision)) return { error: `The app doesn't know the answer "${decision}".` };
  const answered = ChatRuns.get(runId)?.answerPermission?.(requestId, decision) ?? false;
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
  const answered = ChatRuns.get(runId)?.answerQuestions?.(requestId, checked) ?? false;
  return answered ? {} : { error: 'Claude no longer waits on this.' };
});

// Stops a subagent of the run with the ID runId, by its task's ID (taskId), as Stop
// agent does in the Claude Code extension for VS Code, and resolves with {} once the
// chat's claude has been asked, or with { error } when it has ended. One that works in
// the background goes on after its run, so this asks the chat's claude, whose it is.
Bridge.handle('claude:stop-agent', (_event, { runId, taskId }) => {
  if (!PageIds.isTaskId(taskId)) return { error: "The app couldn't tell which agent to stop." };
  const run = ChatRuns.get(runId);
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
  if (!PageIds.isTaskId(taskId)) return { error: "The app couldn't tell which command to read." };
  const claude = TabClaude.of(tabId);
  if (!claude) return { error: 'The Claude Code process that ran the command has exited.' };
  return claude.taskOutput(taskId);
});

// Stops a command in the background, by its task's ID (taskId), as Stop agent stops a
// subagent, through the claude of the tab with the ID tabId, which runs it whichever
// answer started it. Resolves with {} once claude has been asked, or with { error } when
// it has ended, and the command with it.
Bridge.handle('claude:stop-task', (_event, { tabId, taskId }) => {
  if (!PageIds.isTaskId(taskId)) return { error: "The app couldn't tell which command to stop." };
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
  if (ChatRuns.atWork(tabId)) {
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
  ChatRuns.forgetTab(tabId);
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
  ChatRuns.replay(event.sender, tabId);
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
  TabClaude.takeUpLeft(event.sender, HostConnections.of, ChatRuns.keep);
  return [...new Set([...ChatRuns.tabIds(), ...TabClaude.busyTabs()])];
});
