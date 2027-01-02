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

import type { Bridges } from './interfaces/Bridges.ts';

// ---- Sessions: the tabs and projects -------------------------------------------------

export type { Project } from './interfaces/Project.ts';
export type { ProjectSettings } from './interfaces/ProjectSettings.ts';
export type { ProjectFolderSettings } from './interfaces/ProjectFolderSettings.ts';
export type { NewProject } from './interfaces/NewProject.ts';
export type { ProjectAccess } from './interfaces/ProjectAccess.ts';
export type { Host } from './interfaces/Host.ts';
export type { HostAddress } from './interfaces/HostAddress.ts';
export type { NewHost } from './interfaces/NewHost.ts';
export type { FolderHost } from './interfaces/FolderHost.ts';
export type { ProjectHost } from './interfaces/ProjectHost.ts';
export type { Tab } from './interfaces/Tab.ts';
export type { SessionActivity } from './interfaces/SessionActivity.ts';
export type { Task } from './interfaces/Task.ts';
export type { TaskAuthor } from './interfaces/TaskAuthor.ts';
export type { TaskImage } from './interfaces/TaskImage.ts';
export type { TaskDraft } from './interfaces/TaskDraft.ts';
export type { TaskContents } from './interfaces/TaskContents.ts';
export type { ClaudeTaskFields } from './interfaces/ClaudeTaskFields.ts';

export type { SavedTab } from './interfaces/SavedTab.ts';
export type { SavedTask } from './interfaces/SavedTask.ts';
export type { ClaudeTaskDraft } from './interfaces/ClaudeTaskDraft.ts';

export type { SavedTabs } from './interfaces/SavedTabs.ts';
export type { SavedChats } from './interfaces/SavedChats.ts';
export type { SavedSessions } from './interfaces/SavedSessions.ts';
export type { LoadedSessions } from './interfaces/LoadedSessions.ts';

// ---- A chat's conversation ------------------------------------------------------------

export type { SentFile } from './interfaces/SentFile.ts';
export type { ForkPoint } from './interfaces/ForkPoint.ts';
export type { UserMessage } from './interfaces/UserMessage.ts';
export type { ClaudeMessage } from './interfaces/ClaudeMessage.ts';
export type { ErrorMessage } from './interfaces/ErrorMessage.ts';
export type { StoppedMessage } from './interfaces/StoppedMessage.ts';
export type { ChatMessage } from './interfaces/ChatMessage.ts';

export type { Chat } from './interfaces/Chat.ts';
export type { SavedChat } from './interfaces/SavedChat.ts';

// ---- The steps Claude takes on the way to an answer (see claudeSteps.main.ts) ---------

export type { Step } from './interfaces/Step.ts';
export type { TextStep } from './interfaces/TextStep.ts';
export type { WrittenStep } from './interfaces/WrittenStep.ts';
export type { ThinkingStep } from './interfaces/ThinkingStep.ts';
export type { CutPayload } from './interfaces/CutPayload.ts';
export type { FileChange } from './interfaces/FileChange.ts';
export type { AgentDetails } from './interfaces/AgentDetails.ts';
export type { BackgroundCommand } from './interfaces/BackgroundCommand.ts';
export type { ToolInput } from './interfaces/ToolInput.ts';
export type { ToolStep } from './interfaces/ToolStep.ts';

// ---- A claude run -----------------------------------------------------------------------

export type { ContextReading } from './interfaces/ContextReading.ts';
export type { PlanLimit } from './interfaces/PlanLimit.ts';
export type { PlanUsage } from './interfaces/PlanUsage.ts';
export type { ClaudeSettings } from './interfaces/ClaudeSettings.ts';
export type { ModelChoice } from './interfaces/ModelChoice.ts';
export type { ModelOptions } from './interfaces/ModelOptions.ts';
export type { ModelPick } from './interfaces/ModelPick.ts';
export type { MessagePicks } from './interfaces/MessagePicks.ts';
export type { ModelOptionsAnswer } from './interfaces/ModelOptionsAnswer.ts';
export type { PickSwitch } from './interfaces/PickSwitch.ts';
export type { SettingsInUse } from './interfaces/SettingsInUse.ts';

export type { AnswerDetails } from './interfaces/AnswerDetails.ts';
export type { AnswerContent } from './interfaces/AnswerContent.ts';
export type { Answer } from './interfaces/Answer.ts';

// ---- Asking you before Claude acts (see permissionRequests.main.ts) ---------------------

export type { PermissionRequest } from './interfaces/PermissionRequest.ts';
export type { ProposedChange } from './interfaces/ProposedChange.ts';

export type { RequestAnswer } from './interfaces/RequestAnswer.ts';
export type { PermissionAnswer } from './interfaces/PermissionAnswer.ts';

// ---- Questions Claude asks you (see askedQuestions.main.ts) ----------------------------

export type { AskedQuestion } from './interfaces/AskedQuestion.ts';
export type { QuestionOption } from './interfaces/QuestionOption.ts';
export type { QuestionsReply } from './interfaces/QuestionsReply.ts';
export type { QuestionsAnswer } from './interfaces/QuestionsAnswer.ts';
export type { QuestionAnswers } from './interfaces/QuestionAnswers.ts';

export type { StopAgentRequest } from './interfaces/StopAgentRequest.ts';
export type { TaskRequest } from './interfaces/TaskRequest.ts';

export type { TaskOutput } from './interfaces/TaskOutput.ts';

export type { RunEvent } from './interfaces/RunEvent.ts';
export type { StepRunEvent } from './interfaces/StepRunEvent.ts';
export type { AnswerRunEvent } from './interfaces/AnswerRunEvent.ts';
export type { PermissionsRunEvent } from './interfaces/PermissionsRunEvent.ts';
export type { RunRunEvent } from './interfaces/RunRunEvent.ts';
export type { BackgroundRunEvent } from './interfaces/BackgroundRunEvent.ts';
export type { BusyRunEvent } from './interfaces/BusyRunEvent.ts';
export type { ReplayedRunEvent } from './interfaces/ReplayedRunEvent.ts';
export type { ArtifactRunEvent } from './interfaces/ArtifactRunEvent.ts';

// ---- What Claude made in a chat (see ReportArtifactTool in app-mcp-server/) ------------

export type { Artifact } from './interfaces/Artifact.ts';
export type { CommitArtifact } from './interfaces/CommitArtifact.ts';
export type { PullRequestArtifact } from './interfaces/PullRequestArtifact.ts';
export type { PreviewArtifact } from './interfaces/PreviewArtifact.ts';
export type { ReportedArtifact } from './interfaces/ReportedArtifact.ts';

export type { CommitRequest } from './interfaces/CommitRequest.ts';
export type { PreviewRequest } from './interfaces/PreviewRequest.ts';

export type { CommitPage } from './interfaces/CommitPage.ts';
export type { CommitMessageResult } from './interfaces/CommitMessageResult.ts';
export type { PreviewPage } from './interfaces/PreviewPage.ts';

export type { AskRequest } from './interfaces/AskRequest.ts';
export type { SteerRequest } from './interfaces/SteerRequest.ts';
export type { SendResult } from './interfaces/SendResult.ts';
export type { FileCheckpoint } from './interfaces/FileCheckpoint.ts';
export type { RollbackTarget } from './interfaces/RollbackTarget.ts';
export type { ChatRollback } from './interfaces/ChatRollback.ts';
export type { RollbackRequest } from './interfaces/RollbackRequest.ts';
export type { RollbackPreview } from './interfaces/RollbackPreview.ts';

export type { FolderCheck } from './interfaces/FolderCheck.ts';
export type { FolderChoice } from './interfaces/FolderChoice.ts';

// What keeps setting a host up from going on (see SetupProblems in
// setupProblems.main.ts): what went wrong, in a sentence, and what to do about it, in
// another.
export type HostProblem = { what: string; fix: string };

// A host that the app pairs with (see RemoteHost in remoteHost.main.ts): its kind, as the host
// server names it (see HostKind): 'container', the app's container, or 'ssh-host', an SSH host,
// where Claude runs directly, as one of its users; the address and port of the SSH server that
// the app's command starts there, as they were given; the one-time pairing code in that command;
// and for a host the app has already, which it reconnects to, the line that said how to reach it
// until now (reach, see HostLine).
export type PairingRequest = { kind: string; address: string; port: number; code: string; reach?: string };

export type { LocalSetupRequest } from './interfaces/LocalSetupRequest.ts';
export type { LocalSetupState } from './interfaces/LocalSetupState.ts';
export type { RemoteSetupState } from './interfaces/RemoteSetupState.ts';
export type { HostHealth } from './interfaces/HostHealth.ts';

// What one health check found on a host, as its host server says it: that all is well, or
// what's wrong (problem), and why, in words; and of the api check, the disk and the memory,
// what each says more (ApiCheckResult, DiskCheckResult and MemoryCheckResult). A newer host
// server may run a check, or find a problem, that the app has no words for.
export type { HealthCheckResult } from '../../../host/src/protocol/interfaces/HealthCheckResult.ts';
export type { ApiCheckResult } from '../../../host/src/protocol/interfaces/ApiCheckResult.ts';
export type { DiskCheckResult } from '../../../host/src/protocol/interfaces/DiskCheckResult.ts';
export type { MemoryCheckResult } from '../../../host/src/protocol/interfaces/MemoryCheckResult.ts';
export type { HostServerVersion } from './interfaces/HostServerVersion.ts';
export type { LatestHostServer } from './interfaces/LatestHostServer.ts';
export type { HostUpdateResult } from './interfaces/HostUpdateResult.ts';
export type { SignInState } from './interfaces/SignInState.ts';

export type { AppKeyResult } from './interfaces/AppKeyResult.ts';

export type { Skill } from './interfaces/Skill.ts';
export type { FoundSkill } from './interfaces/FoundSkill.ts';
export type { SkillSearch } from './interfaces/SkillSearch.ts';
export type { CheckedCopy } from './interfaces/CheckedCopy.ts';
export type { SessionPlace } from './interfaces/SessionPlace.ts';
export type { SessionSkill } from './interfaces/SessionSkill.ts';
export type { SlashCommand } from './interfaces/SlashCommand.ts';
export type { SlashCommandsLookup } from './interfaces/SlashCommandsLookup.ts';
export type { ProjectMcpServer } from './interfaces/ProjectMcpServer.ts';
export type { ProjectPlugin } from './interfaces/ProjectPlugin.ts';
export type { ProjectCustomizations } from './interfaces/ProjectCustomizations.ts';
export type { TaskCustomizations } from './interfaces/TaskCustomizations.ts';
export type { TaskCustomizationsLookup } from './interfaces/TaskCustomizationsLookup.ts';


// ---- MCP servers, on the Skills page (see src/lib/customizations/claude-mcp-servers/) ---

export type { McpServer } from './interfaces/McpServer.ts';
export type { McpTool } from './interfaces/McpTool.ts';
export type { McpCheck } from './interfaces/McpCheck.ts';

// What came of removing an MCP server, or of putting a removed one back: nothing, once
// it's done, or why it couldn't be, in a sentence.
export type McpServerChange = { problem?: string };

// ---- Plugins, on the Skills page (see src/lib/customizations/claude-plugins/) ---

export type { Plugin } from './interfaces/Plugin.ts';
export type { PluginContents } from './interfaces/PluginContents.ts';
export type { PluginCheck } from './interfaces/PluginCheck.ts';

// What came of enabling, disabling or uninstalling a plugin: nothing, once it's done, or
// why it couldn't be, in a sentence.
export type PluginChange = { problem?: string };

export type { MadeWorktree } from './interfaces/MadeWorktree.ts';
export type { SavedPaste } from './interfaces/SavedPaste.ts';
export type { TaskImageBytes } from './interfaces/TaskImageBytes.ts';

// ---- Dictating a prompt instead of typing it (see TextBox.main.ts) ---------------------

export type { SpeechModelStatus } from './interfaces/SpeechModelStatus.ts';

export type { Transcription } from './interfaces/Transcription.ts';

// ---- How fast the app is (see PerformanceMonitor.main.ts, and hangLog.main.ts) ---------

export type { ProcessReading } from './interfaces/ProcessReading.ts';
export type { ClaudeProcessReading } from './interfaces/ClaudeProcessReading.ts';
export type { ChannelTraffic } from './interfaces/ChannelTraffic.ts';
export type { EventLoopDelay } from './interfaces/EventLoopDelay.ts';
export type { PerformanceReading } from './interfaces/PerformanceReading.ts';
export type { BusEventsReading } from './interfaces/BusEventsReading.ts';
export type { BusEventListing } from './interfaces/BusEventListing.ts';
export type { BusEventSummary } from './interfaces/BusEventSummary.ts';
export type { BusEventMetadata } from '../../../host/src/protocol/interfaces/BusEventMetadata.ts';
export type { BusEventsRequest } from './interfaces/BusEventsRequest.ts';
export type { BusEventsUpdate } from './interfaces/BusEventsUpdate.ts';
export type { PageHangReport } from './interfaces/PageHangReport.ts';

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
