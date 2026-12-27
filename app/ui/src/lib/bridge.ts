// What passes between the page and the main process, and what each may ask of the other.
// The page calls the functions in Bridges, which preload.ts gives it as window.claude,
// window.sessions and the rest. preload.ts makes each one a request on a channel in
// Requests, which the main process answers (see handle in bridge/bridge.main.ts), or a
// listener on a channel in Events, which the main process sends on (see send in
// bridge/bridge.main.ts). TypeScript checks the page, preload.ts and the main process
// against this file, so a misspelled channel, or a call with the wrong arguments, fails
// the type check (npm run typecheck) rather than in the running app.
//
// It holds only types, so nothing in it runs, and both sides can import it. Each interface
// is in a file of its own in interfaces/ beside this file (see "TypeScript" in the
// coding-style skill, in .claude/skills/ at the repository's root), and this file exports
// them all, with its type aliases, where they stood, so the rest of the app imports them
// from here.

import type { AnswerDetails } from './interfaces/AnswerDetails.ts';
import type { Bridges } from './interfaces/Bridges.ts';
import type { ClaudeMessage } from './interfaces/ClaudeMessage.ts';
import type { CommitArtifact } from './interfaces/CommitArtifact.ts';
import type { PullRequestArtifact } from './interfaces/PullRequestArtifact.ts';
import type { PreviewArtifact } from './interfaces/PreviewArtifact.ts';
import type { ErrorMessage } from './interfaces/ErrorMessage.ts';
import type { McpServer } from './interfaces/McpServer.ts';
import type { Plugin } from './interfaces/Plugin.ts';
import type { StoppedMessage } from './interfaces/StoppedMessage.ts';
import type { TextStep } from './interfaces/TextStep.ts';
import type { ThinkingStep } from './interfaces/ThinkingStep.ts';
import type { StepRunEvent } from './interfaces/StepRunEvent.ts';
import type { BackgroundRunEvent } from './interfaces/BackgroundRunEvent.ts';
import type { AnswerRunEvent } from './interfaces/AnswerRunEvent.ts';
import type { PermissionsRunEvent } from './interfaces/PermissionsRunEvent.ts';
import type { RunRunEvent } from './interfaces/RunRunEvent.ts';
import type { BusyRunEvent } from './interfaces/BusyRunEvent.ts';
import type { ReplayedRunEvent } from './interfaces/ReplayedRunEvent.ts';
import type { ArtifactRunEvent } from './interfaces/ArtifactRunEvent.ts';
import type { ToolStep } from './interfaces/ToolStep.ts';
import type { UserMessage } from './interfaces/UserMessage.ts';
import type { ClaudeCodeCheckResult } from './interfaces/ClaudeCodeCheckResult.ts';
import type { LocalSetupFailedState } from './interfaces/LocalSetupFailedState.ts';
import type { SignInCheckResult } from './interfaces/SignInCheckResult.ts';
import type { ApiCheckResult } from './interfaces/ApiCheckResult.ts';
import type { DiskCheckResult } from './interfaces/DiskCheckResult.ts';
import type { MemoryCheckResult } from './interfaces/MemoryCheckResult.ts';
import type { ProcessCheckResult } from './interfaces/ProcessCheckResult.ts';

// ---- Sessions: the tabs and projects -------------------------------------------------

export type { Project } from './interfaces/Project.ts';
export type { NewProject } from './interfaces/NewProject.ts';
export type { ProjectSettings } from './interfaces/ProjectSettings.ts';
export type { ProjectAccess } from './interfaces/ProjectAccess.ts';
export type { Host } from './interfaces/Host.ts';
export type { NewHost } from './interfaces/NewHost.ts';
export type { ReachedHost } from './interfaces/ReachedHost.ts';
export type { NamedHost } from './interfaces/NamedHost.ts';
export type { FolderHost } from './interfaces/FolderHost.ts';
export type { HostAccess } from './interfaces/HostAccess.ts';
export type { Tab } from './interfaces/Tab.ts';
export type { Task } from './interfaces/Task.ts';
export type { TaskDetails } from './interfaces/TaskDetails.ts';
export type { WrittenTask } from './interfaces/WrittenTask.ts';
export type { TaskAuthor } from './interfaces/TaskAuthor.ts';
export type { TaskImage } from './interfaces/TaskImage.ts';
export type { ClaudeTaskDraft } from './interfaces/ClaudeTaskDraft.ts';
export type { TaskDraft } from './interfaces/TaskDraft.ts';
export type { Numbered } from './interfaces/Numbered.ts';
export type { TaskLabel } from './interfaces/TaskLabel.ts';
export type { TabLabel } from './interfaces/TabLabel.ts';
export type { TabLastMessage } from './interfaces/TabLastMessage.ts';
export type { SavedTabState } from './interfaces/SavedTabState.ts';
export type { TabActivity } from './interfaces/TabActivity.ts';
export type { TabState } from './interfaces/TabState.ts';
export type { SavedTabFields } from './interfaces/SavedTabFields.ts';
export type { SavedTab } from './interfaces/SavedTab.ts';
export type { SavedTask } from './interfaces/SavedTask.ts';
export type { ProjectLabel } from './interfaces/ProjectLabel.ts';

export type { SavedTabs } from './interfaces/SavedTabs.ts';
export type { SavedChats } from './interfaces/SavedChats.ts';
export type { SavedSessions } from './interfaces/SavedSessions.ts';
export type { LoadedSessions } from './interfaces/LoadedSessions.ts';

// ---- A chat's conversation ------------------------------------------------------------

// The permission modes a message can be sent in, as claude's --permission-mode flag names
// them (see PermissionModePicker).
export type PermissionMode = 'auto' | 'manual' | 'acceptEdits' | 'dontAsk' | 'bypassPermissions';

export type { SentFile } from './interfaces/SentFile.ts';
export type { ForkPoint } from './interfaces/ForkPoint.ts';
export type { UserMessage } from './interfaces/UserMessage.ts';
export type { ClaudeMessage } from './interfaces/ClaudeMessage.ts';
export type { ErrorMessage } from './interfaces/ErrorMessage.ts';
export type { StoppedMessage } from './interfaces/StoppedMessage.ts';

// A message in a chat's conversation, by who it's from (role). restored marks one that
// came with the conversation when the chat opened, which is drawn in place rather than
// animated in (see RestoredChats.messagesOf).
export type ChatMessage = UserMessage | ClaudeMessage | ErrorMessage | StoppedMessage;

export type { Chat } from './interfaces/Chat.ts';
export type { SavedChat } from './interfaces/SavedChat.ts';

// ---- The steps Claude takes on the way to an answer (see claudeSteps.main.ts) ---------
//
// A step a subagent took has parent, the ID of the call that started the subagent.

export type { TextStep } from './interfaces/TextStep.ts';
export type { ThinkingStep } from './interfaces/ThinkingStep.ts';
export type { CutPayload } from './interfaces/CutPayload.ts';
export type { FileChange } from './interfaces/FileChange.ts';
export type { AgentDetails } from './interfaces/AgentDetails.ts';
export type { BackgroundCommand } from './interfaces/BackgroundCommand.ts';
export type { ToolInput } from './interfaces/ToolInput.ts';
export type { ToolStep } from './interfaces/ToolStep.ts';

export type Step = TextStep | ThinkingStep | ToolStep;

// ---- A claude run -----------------------------------------------------------------------

export type { ContextReading } from './interfaces/ContextReading.ts';
export type { PlanLimit } from './interfaces/PlanLimit.ts';
export type { PlanUsage } from './interfaces/PlanUsage.ts';
export type { ClaudeSettings } from './interfaces/ClaudeSettings.ts';
export type { ModelChoice } from './interfaces/ModelChoice.ts';
export type { ModelOptions } from './interfaces/ModelOptions.ts';
export type { ModelPick } from './interfaces/ModelPick.ts';

// What claude answered: its reply, what went wrong (error), or that you stopped it before
// it answered (stopped), with the rest it said. An error with signIn says that Claude isn't
// signed in on the chat's host, or that Claude Code isn't installed there, for the chat to
// see to it there (see SignInCard).
export type AnswerContent = AnswerDetails &
  (
    | { reply: string; error?: undefined; stopped?: undefined }
    | { error: string; signIn?: true; reply?: undefined; stopped?: undefined }
    | { stopped: true; reply?: undefined; error?: undefined }
  );

// An answer, as the main process tells the page: what claude answered, with the answer's
// ID (id), when claude started on it and when it came (startedAt and at, Date.now()
// times), and whether the run ends with it (final).
export type Answer = AnswerContent & {
  id: string;
  startedAt: number;
  at: number;
  final: boolean;
};

// ---- Asking you before Claude acts (see permissionRequests.main.ts) ---------------------

export type { PermissionRequest } from './interfaces/PermissionRequest.ts';
export type { ProposedChange } from './interfaces/ProposedChange.ts';

// Your answer to a permission request: allow it this once ('allow'), allow it and the
// same again for the rest of the session ('allow-session', see sessionAllowLabel),
// allow it and what it offers to allow from now on ('allow-always', see
// alwaysAllowLabel), or deny it, which stops Claude, as No does in Claude Code.
export type PermissionDecision = 'allow' | 'allow-session' | 'allow-always' | 'deny';

export type { PermissionAnswer } from './interfaces/PermissionAnswer.ts';

// ---- Questions Claude asks you (see askedQuestions.main.ts) ----------------------------

export type { AskedQuestion } from './interfaces/AskedQuestion.ts';
export type { QuestionOption } from './interfaces/QuestionOption.ts';
export type { QuestionAnswers } from './interfaces/QuestionAnswers.ts';
export type { QuestionsReply } from './interfaces/QuestionsReply.ts';
export type { QuestionsAnswer } from './interfaces/QuestionsAnswer.ts';

export type { StopAgentRequest } from './interfaces/StopAgentRequest.ts';
export type { TaskRequest } from './interfaces/TaskRequest.ts';

// The end of what a command in the background has printed, as claude reads it for the
// app, which costs no tokens: at most its last 8 KiB (output), as it printed it, colour
// codes and all; how many bytes it has printed in all (totalBytes); and whether output is
// only the end of it (truncated). Or why it couldn't be read (error), such as when the
// claude that ran it has ended.
export type TaskOutput = { output: string; totalBytes: number; truncated: boolean; error?: undefined } | { error: string };

// Something that happens in a tab's runs, as the main process tells the page:
// - 'step': a step Claude takes in a run, as it takes it and each time it changes.
// - 'answer': an answer from a run.
// - 'permissions': what Claude waits on you to allow or deny in a run, the oldest first,
//   each time that changes: as claude asks, and as each is answered, or dropped because
//   claude no longer needs it, such as when you stop Claude.
// - 'run': a run the main process still has, for a chat that's starting over to take it
//   up (see 'claude:replay-runs'), or one the chat is to take up as its run working now: a
//   turn the chat's claude started by itself, as when a command it ran in the
//   background ends, or a message that waited for such a turn, as claude starts on it.
//   It says whether the run's finished, whether you've stopped what it's answering now
//   (stopping), when claude started on that (turnStartedAt), its steps on it so far, what
//   it waits on you to allow or deny (permissions), and its answers that the tab's
//   conversation hasn't been saved with.
// - 'background': a subagent or command in the background of an answer the chat has
//   had, which works on after it: its call as claude says of it now (call), each time
//   that changes until it has ended, the last time as it ended, or as stopped when claude
//   ends; and for a chat taking up its runs (see 'claude:replay-runs'), each still at work.
// - 'busy': whether the tab's claude has work under way, each time that changes, and for
//   a chat taking up its runs: a turn, a command or subagent that works on in the
//   background, or the end of one that it has still to tell Claude of, which it starts a
//   turn for at once. As the user asked, the tab counts as at work until none is left, so
//   it isn't done while anything works on in the background.
// - 'replayed': all the main process has of the tab's runs has been told.
// - 'artifact': something Claude made, as it reported it (see ReportArtifactTool in
//   app-mcp-server/, beside this file), with when, for the chat to keep and its
//   side panel to show: as Claude reports it, and again for a chat taking up its
//   runs (see 'claude:replay-runs'), which takes in one it already has in place of the
//   one it has.
export type RunEvent =
  | StepRunEvent
  | BackgroundRunEvent
  | AnswerRunEvent
  | PermissionsRunEvent
  | RunRunEvent
  | BusyRunEvent
  | ReplayedRunEvent
  | ArtifactRunEvent;

export type { StepRunEvent } from './interfaces/StepRunEvent.ts';
export type { BackgroundRunEvent } from './interfaces/BackgroundRunEvent.ts';
export type { AnswerRunEvent } from './interfaces/AnswerRunEvent.ts';
export type { PermissionsRunEvent } from './interfaces/PermissionsRunEvent.ts';
export type { RunRunEvent } from './interfaces/RunRunEvent.ts';
export type { BusyRunEvent } from './interfaces/BusyRunEvent.ts';
export type { ReplayedRunEvent } from './interfaces/ReplayedRunEvent.ts';
export type { ArtifactRunEvent } from './interfaces/ArtifactRunEvent.ts';

// ---- What Claude made in a chat (see ReportArtifactTool in app-mcp-server/) ------------

export type { CommitArtifact } from './interfaces/CommitArtifact.ts';
export type { PullRequestArtifact } from './interfaces/PullRequestArtifact.ts';
export type { PreviewArtifact } from './interfaces/PreviewArtifact.ts';

// Something Claude made in a chat, an artifact, which it reports for the chat's side panel
// to show: a commit, a pull request, or a preview, a page it made for you to look at.
// Each is told apart from the rest by its hash, its URL or its file, so a second
// report of the same one updates it.
export type Artifact = CommitArtifact | PullRequestArtifact | PreviewArtifact;

// An artifact as the chat keeps it (see ChatArtifacts in claude-input/lib/): what Claude
// reported of it, and when it first did (reportedAt, a Date.now() time), which is when
// Claude made it; and for a preview it has reported again since, when it last did
// (editedAt), as that's when its page last changed. A preview saved before the app kept
// both has only the last, as its reportedAt.
export type ReportedArtifact = Artifact & { reportedAt: number; editedAt?: number };

export type { CommitRequest } from './interfaces/CommitRequest.ts';
export type { PreviewRequest } from './interfaces/PreviewRequest.ts';

// Where a commit Claude made is on the web, as git in its repository says (see Commits in
// artifact-list's lib/commits/): once a remote-tracking branch contains it, the URL of the
// commit's page on that remote's site (url), and whether the site is GitHub (onGitHub); or
// why there's none (unavailable): no remote-tracking branch contains it yet (not-pushed),
// the repository has no remote on the web (no-remote), or git couldn't find the commit
// (not-found).
export type CommitPage =
  | { url: string; onGitHub: boolean; unavailable?: undefined }
  | { unavailable: 'not-pushed' | 'no-remote' | 'not-found'; url?: undefined; onGitHub?: undefined };

// A commit Claude made, as git in its repository keeps its message (see Commits in
// artifact-list's lib/commits/): its whole message, its title on the first line, then its
// body; or why it can't be read (unavailable): git couldn't find the commit (not-found).
export type CommitMessageResult = { message: string; unavailable?: undefined } | { unavailable: 'not-found'; message?: undefined };

// A page Claude made for you to look at, a preview, as its file holds it now (see Previews
// in artifact-list's lib/previews/, and HostClient.previewPage for one on a host): the
// page's HTML (html); or why it can't be shown (unavailable): there's no such file
// (not-found), the file isn't a page, one whose name ends in .html or .htm (not-a-page),
// it's bigger than the panel shows (too-big), the app can't reach the host it's on
// (offline), or that host's server is from before it could read pages (outdated).
export type PreviewPage =
  | { html: string; unavailable?: undefined }
  | { unavailable: 'not-found' | 'not-a-page' | 'too-big' | 'offline' | 'outdated'; html?: undefined };

export type { AskRequest } from './interfaces/AskRequest.ts';
export type { SteerRequest } from './interfaces/SteerRequest.ts';
export type { SendResult } from './interfaces/SendResult.ts';
export type { FileCheckpoint } from './interfaces/FileCheckpoint.ts';
export type { RollbackRequest } from './interfaces/RollbackRequest.ts';

// What a rollback would do to the files Claude changed (see FileCheckpoint): the files it
// would restore, each by its path from the session's folder, or by its absolute path when
// it's anywhere else (files, empty when none has changed since); or why none can be
// restored (unavailable), in words that follow "Files can't be restored: ", when only the
// conversation would be rolled back.
export type RollbackPreview = { files: string[]; unavailable?: undefined } | { unavailable: string; files?: undefined };

// Whether text names a folder that's there: its absolute path, or what to say in the
// dialog.
export type FolderCheck = { path: string; error?: undefined } | { error: string; path?: undefined };

// What keeps setting a host up from going on (see SetupProblems in
// setupProblems.main.ts): what went wrong, in a sentence, and what to do about it, in
// another.
export type HostProblem = { what: string; fix: string };

// The kinds of host, as the host server names them (HostKind in app/host/src/protocol.ts): the
// app's container, and an SSH host, where Claude runs directly, as one of its users.
export type HostKind = 'container' | 'ssh-host';

// A host that the app pairs with (see RemoteSetup in remoteSetup.main.ts): its kind; the
// address and port of the SSH server that the app's command starts there, as they were given;
// the one-time pairing code in that command; and for a host the app has already, which it
// reconnects to, the line that said how to reach it until now (reach, see HostLine).
export type PairingRequest = { kind: HostKind; address: string; port: number; code: string; reach?: string };

// Where getting the container running on the local machine has got to (see LocalSetup in
// localSetup.main.ts):
// - 'docker': the app is looking for Docker, and goes on while it isn't there, with why it
//   isn't (problem), once it has looked.
// - 'download': Docker is downloading the container's image: how much of it has come
//   (received), and how big it is (size), once Docker has said, in bytes.
// - 'extract': all of the image has come, and Docker is extracting it.
// - 'start': the container is starting.
// - 'connected': it's running and has answered the app, which reaches it by the line reach
//   (see HostLine).
// - 'failed': something keeps it from going on (problem) at a step (at).
// From 'extract' on, size is how big the image it downloaded is, and left out when it
// downloaded none, as when the container was there already.
export type LocalSetupState =
  | { step: 'docker'; problem?: HostProblem }
  | { step: 'download'; received: number; size?: number }
  | { step: 'extract'; size?: number }
  | { step: 'start'; size?: number }
  | { step: 'connected'; reach: string; size?: number }
  | LocalSetupFailedState;
export type { LocalSetupFailure } from './interfaces/LocalSetupFailure.ts';
export type { LocalSetupFailedState } from './interfaces/LocalSetupFailedState.ts';

// Where waiting for a remote host's host server has got to, which the app's command starts, in
// a container or on an SSH host (see RemoteSetup in remoteSetup.main.ts):
// - 'look': the app is looking for it at the address and port, with what it found there
//   last (found): nothing yet, as it's still looking ('looking'); no answer ('no-answer');
//   that the hostname doesn't resolve ('unresolved'); the host, with nothing listening on
//   the port ('port-closed'); something on the port that hasn't authorized the app's key, as
//   nothing has until the command has run there ('unauthorized'); or the host server, whose
//   code from the command has expired, so the command has to run again ('code-expired').
// - 'pair': something accepts connections there, and the app is checking that it's what the
//   command started.
// - 'connected': it is, and the app reaches it by the line reach (see HostLine). Claude runs
//   there as user, which a container from before it said so leaves out.
// - 'failed': something keeps the app from ever connecting (problem).
export type RemoteSetupState =
  | { step: 'look'; found: LookFinding }
  | { step: 'pair' }
  | { step: 'connected'; reach: string; user?: string }
  | { step: 'failed'; problem: HostProblem };

// What the app last found at a remote host's address and port while it looks for its host
// server there (see 'look' in RemoteSetupState).
export type LookFinding = 'looking' | 'no-answer' | 'unresolved' | 'port-closed' | 'unauthorized' | 'code-expired';

// Whether the app can reach a host (see HostClient in hostClient.main.ts):
// connected while it can; connecting while it tries because you asked, as with Retry; and
// offline otherwise (see UnreachedHostStatus).
export type HostStatus = 'connected' | UnreachedHostStatus;

// How a host is while the app can't reach it (see HostStatus): connecting while it tries
// because you asked, and offline otherwise.
export type UnreachedHostStatus = 'connecting' | 'offline';

export type { HostHealth } from './interfaces/HostHealth.ts';

// The status in how a host is (see HostHealth):
// - 'healthy': every health check passed there when they last ran, and Claude hasn't been
//   refused in a chat there since.
// - 'unhealthy': the app can reach it, but a session wouldn't work there: a health check
//   fails, or Claude was refused.
// - 'connecting': the app tries to reach it because you asked, or has just reached it, and the
//   health checks there haven't run yet.
// - 'offline': the app can't reach it, or it no longer answers.
// - 'unknown': the app can reach it, which is all it knows, as its host server is from before
//   the health checks. Updating the container or the SSH host puts that right.
export type HostHealthStatus = 'healthy' | 'unhealthy' | 'connecting' | 'offline' | 'unknown';

// What one health check found on a host, as its host server says it (HealthCheckResult in
// app/host/src/protocol.ts): that all is well, or what's wrong (problem), and why, in words. Of a
// disk and the memory, how much is left and how much there is, in bytes. A newer host server may
// run a check, or find a problem, that isn't here.
// HealthCheckResults has each by its check's name.
export type HealthCheckResult = ClaudeCodeCheckResult | SignInCheckResult | ApiCheckResult | DiskCheckResult | MemoryCheckResult | ProcessCheckResult;
export type { HealthCheckFinding } from './interfaces/HealthCheckFinding.ts';
export type { ClaudeCodeCheckResult } from './interfaces/ClaudeCodeCheckResult.ts';
export type { SignInCheckResult } from './interfaces/SignInCheckResult.ts';
export type { ApiCheckResult } from './interfaces/ApiCheckResult.ts';
export type { DiskCheckResult } from './interfaces/DiskCheckResult.ts';
export type { MemoryCheckResult } from './interfaces/MemoryCheckResult.ts';
export type { ProcessCheckResult } from './interfaces/ProcessCheckResult.ts';
export type { HealthCheckResults } from './interfaces/HealthCheckResults.ts';

// The version of a host's host server, as it said as the app last connected to it (see
// HostServerConnection.version): such as 1.6.7, the same for a container and an SSH host;
// empty for one built by hand, which has none; or null for one from before hosts said.
export type HostVersion = string | null;

// What came of having a host's host server update itself: the version it has installed, which
// it then restarts as, or why it couldn't, in a sentence (error).
export type HostUpdateResult = { version: string; error?: undefined } | { error: string; version?: undefined };

// Where Claude Code's installer on a host has got to, as what it prints says (see
// ClaudeInstaller in claudeInstaller.main.ts): downloading Anthropic's installer
// ('installer'); downloading Claude Code and verifying its checksum ('claude-code'); and
// setting up the claude command, with claude install ('set-up').
export type InstallStage = 'installer' | 'claude-code' | 'set-up';

// Where signing Claude in on a host has got to, with Claude Code installed there first, as a
// new container comes without it (see ClaudeSignIn in claudeSignIn.main.ts):
// - 'checking': claude there is being asked whether it's signed in.
// - 'not-installed': there's no claude there to ask, as Claude Code isn't installed, with why
//   the last attempt to install it failed (problem), and the stage it failed at (failedAt).
// - 'installing': Claude Code's installer is running there, at stage (see InstallStage).
// - 'signed-out': it isn't signed in, with why the last attempt to sign it in failed
//   (problem).
// - 'opening': claude's sign-in is starting there, and its page is about to open.
// - 'browser': its page is open in your browser, which comes back to the app by itself.
// - 'code': its page is open in your browser, and shows a code for you to give the app,
//   with what claude says is wrong with the last one you gave (problem).
// - 'finishing': the browser has come back, or claude has the code, and it's signing in.
// - 'signed-in': it's signed in, with the account's email address, when claude names one
//   (account), which it doesn't for a token or an API key.
export type SignInState =
  | { step: 'checking' }
  | { step: 'not-installed'; problem?: string; failedAt?: InstallStage }
  | { step: 'installing'; stage: InstallStage }
  | { step: 'signed-out'; problem?: string }
  | { step: 'opening' }
  | { step: 'browser' }
  | { step: 'code'; problem?: string }
  | { step: 'finishing' }
  | { step: 'signed-in'; account?: string };

// How you sign Claude in on a host: on a page that redirects your browser back to the app
// (browser), or one that shows a code you give the app (code).
export type SignInWay = 'browser' | 'code';

// The app's own SSH public key, for what you run on a host to authorize it there (see
// Ssh.publicKey), or what kept it from being made.
export type AppKeyResult = { key: string; error?: undefined } | { error: string; key?: undefined };

// Where a skill's folder is, which says where Claude loads it (see skillFolders.main.ts):
// your personal skills, which Claude loads in every session; a project's .claude/skills,
// which it loads in sessions in that project; any other folder, which it doesn't load
// skills from; or the app's own plugin, whose skills, its system skills, come with the
// app and are in every session (see AppPlugin in appPlugin.main.ts).
export type SkillScope = 'personal' | 'project' | 'other' | 'system';

export type { Skill } from './interfaces/Skill.ts';
export type { FoundSkill } from './interfaces/FoundSkill.ts';
export type { SkillSearch } from './interfaces/SkillSearch.ts';
export type { SessionSkill } from './interfaces/SessionSkill.ts';
export type { SlashCommand } from './interfaces/SlashCommand.ts';
export type { ProjectMcpServer } from './interfaces/ProjectMcpServer.ts';
export type { ProjectPlugin } from './interfaces/ProjectPlugin.ts';
export type { ProjectCustomizations } from './interfaces/ProjectCustomizations.ts';
export type { TaskCustomizations } from './interfaces/TaskCustomizations.ts';


// ---- MCP servers, on the Skills page (see skills-page/lib/claude-mcp/) ----------

// Whether Claude Code connects to an MCP server, as claude last said: connected; waiting
// for you to sign in; failed; still connecting when the app stopped waiting for it; or
// disabled in Claude Code's settings. Or, for one removed on the Skills page that Claude
// Code's settings now block, such as a claude.ai connector, removed (see McpServerRemoval
// in skills-page/lib/claude-mcp/real-claude-mcp/mcp-server-removal/).
export type McpServerStatus = 'connected' | 'needs-sign-in' | 'failed' | 'connecting' | 'disabled' | 'removed';

// Which of Claude Code's settings an MCP server of yours is in, as claude mcp remove takes
// it (its --scope): your own, for every folder (user); yours for one folder (local); or
// that folder's .mcp.json (project).
export type McpConfigScope = 'user' | 'local' | 'project';

// Where an MCP server comes from, which says where Claude has it: Claude Code's user,
// local or project scope (see McpConfigScope); your claude.ai account, as a connector; a
// plugin; your organization's managed settings; somewhere else; or the app itself, whose
// servers, its system MCP servers, come with the app and are in every session (see
// SystemMcpServers in skills-page/lib/systemMcpServers.main.ts).
export type McpServerScope = 'user' | 'local' | 'project' | 'claude.ai' | 'plugin' | 'managed' | 'other' | 'system';

// How Claude Code reaches an MCP server: a program it starts on the local machine
// (stdio), a URL on the web (web), a connector on your claude.ai account
// (claude.ai), or the app itself, which answers claude's messages for it (app).
export type McpTransport = 'stdio' | 'web' | 'claude.ai' | 'app';

export type { McpServer } from './interfaces/McpServer.ts';
export type { McpTool } from './interfaces/McpTool.ts';

// What asking claude for its MCP servers found: the servers, or why it couldn't say, in
// a sentence, such as that Claude Code isn't installed.
export type McpCheck = { servers: McpServer[]; problem?: undefined } | { problem: string; servers?: undefined };

// What came of removing an MCP server, or of putting a removed one back: nothing, once
// it's done, or why it couldn't be, in a sentence.
export type McpServerChange = { problem?: string };

// ---- Plugins, on the Skills page (see skills-page/lib/claude-plugins/) ------------

// Which of Claude Code's settings install a plugin, as claude plugin enable, disable and
// uninstall take it (their --scope): your own, for every folder (user); a folder's own,
// shared with its repository (project), or yours for that folder alone (local), the folder
// being your home folder, where the page asks claude; or your organization's managed
// settings (managed), which Floqix can't change.
export type PluginScope = 'user' | 'project' | 'local' | 'managed';

export type { Plugin } from './interfaces/Plugin.ts';
export type { PluginContents } from './interfaces/PluginContents.ts';
export type { PluginNamedContents } from './interfaces/PluginNamedContents.ts';

// What asking claude for its plugins found: the plugins, or why it couldn't say, in a
// sentence, such as that Claude Code isn't installed.
export type PluginCheck = { plugins: Plugin[]; problem?: undefined } | { problem: string; plugins?: undefined };

// What came of enabling, disabling or uninstalling a plugin: nothing, once it's done, or
// why it couldn't be, in a sentence.
export type PluginChange = { problem?: string };

// The git worktree made for a fork (see Worktrees in app/host/src/worktrees/worktrees.ts): the
// folder the fork works in, its copy of the folder it was forked from (from); none of them,
// when that folder isn't in a git repository, and the fork works in it too; or what kept
// the worktree from being made (error).
export type MadeWorktree =
  | { folder: string; from: string; error?: undefined }
  | { folder?: undefined; from?: undefined; error?: undefined }
  | { error: string; folder?: undefined; from?: undefined };

// An image pasted into the text box, saved to disk: where it was saved and its file's
// name, or what went wrong.
export type SavedPaste = { path: string; name: string; error?: undefined } | { error: string; path?: undefined; name?: undefined };

// ---- Dictating a prompt instead of typing it (see TextBox.main.ts) ---------------------

export type { SpeechModelStatus } from './interfaces/SpeechModelStatus.ts';

// What was said in some speech, or '' when nobody spoke in it, or what kept it from being
// transcribed.
export type Transcription = { text: string; error?: undefined } | { error: string; text?: undefined };

// ---- How fast the app is (see PerformanceMonitor.main.ts) -----------------------------

export type { ProcessReading } from './interfaces/ProcessReading.ts';
export type { ClaudeProcessReading } from './interfaces/ClaudeProcessReading.ts';
export type { ChannelTraffic } from './interfaces/ChannelTraffic.ts';
export type { EventLoopDelay } from './interfaces/EventLoopDelay.ts';
export type { PerformanceReading } from './interfaces/PerformanceReading.ts';
export type { BusEventsReading } from './interfaces/BusEventsReading.ts';
export type { BusEventListing } from './interfaces/BusEventListing.ts';
export type { BusEventSummary } from './interfaces/BusEventSummary.ts';
export type { BusEventsUpdate } from './interfaces/BusEventsUpdate.ts';

// ---- A session's CPU and memory usage (see ChatPerformance.main.ts) --------------------

export type { SessionResourceUsage } from './interfaces/SessionResourceUsage.ts';
export type { SessionUsageReading } from './interfaces/SessionUsageReading.ts';

// ---- Another version of the app (see appUpdates.main.ts) -------------------------------

export type { AppRelease } from './interfaces/AppRelease.ts';
export type { AppUpdate } from './interfaces/AppUpdate.ts';
export type { UpdateStatus } from './interfaces/UpdateStatus.ts';
export type { UpdateInstall } from './interfaces/UpdateInstall.ts';

// ---- The channels ---------------------------------------------------------------------

export type { Requests } from './interfaces/Requests.ts';
export type { Events } from './interfaces/Events.ts';

// ---- What the page gets: window.claude and the rest -------------------------------------

// Calling it stops the calls to the listener it was returned for.
export type Unsubscribe = () => void;

export type { ClaudeBridge } from './interfaces/ClaudeBridge.ts';
export type { SessionsBridge } from './interfaces/SessionsBridge.ts';
export type { NotificationsBridge } from './interfaces/NotificationsBridge.ts';
export type { ProjectsBridge } from './interfaces/ProjectsBridge.ts';
export type { HostsBridge } from './interfaces/HostsBridge.ts';
export type { HostSetupBridge } from './interfaces/HostSetupBridge.ts';
export type { SkillsBridge } from './interfaces/SkillsBridge.ts';
export type { ForksBridge } from './interfaces/ForksBridge.ts';
export type { ArtifactsBridge } from './interfaces/ArtifactsBridge.ts';
export type { ClipboardBridge } from './interfaces/ClipboardBridge.ts';
export type { FilesBridge } from './interfaces/FilesBridge.ts';
export type { SpeechBridge } from './interfaces/SpeechBridge.ts';
export type { AppWindowBridge } from './interfaces/AppWindowBridge.ts';
export type { PerformanceMonitorBridge } from './interfaces/PerformanceMonitorBridge.ts';
export type { UpdatesBridge } from './interfaces/UpdatesBridge.ts';
export type { EarlyDevelopmentBridge } from './interfaces/EarlyDevelopmentBridge.ts';
export type { Bridges } from './interfaces/Bridges.ts';

declare global {
  interface Window extends Bridges {}
}
