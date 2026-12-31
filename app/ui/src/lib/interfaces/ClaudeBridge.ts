import type { AskRequest } from './AskRequest.ts';
import type { SendResult } from './SendResult.ts';
import type { SteerRequest } from './SteerRequest.ts';
import type { PermissionAnswer } from './PermissionAnswer.ts';
import type { QuestionsAnswer } from './QuestionsAnswer.ts';
import type { StopAgentRequest } from './StopAgentRequest.ts';
import type { TaskRequest } from './TaskRequest.ts';
import type { FileCheckpoint } from './FileCheckpoint.ts';
import type { RollbackRequest } from './RollbackRequest.ts';
import type { RollbackPreview, RunEvent, TaskOutput, Unsubscribe } from '../bridge.ts';
import type { ModelOptionsAnswer } from './ModelOptionsAnswer.ts';
import type { SettingsInUse } from './SettingsInUse.ts';
import type { SlashCommand } from './SlashCommand.ts';
import type { SlashCommandsLookup } from './SlashCommandsLookup.ts';

// The claude CLI, which the main process runs for the page (see ClaudeInput.main.ts and
// modelSettings.main.ts).
export interface ClaudeBridge {
  // Sends a prompt (see AskRequest). What comes of it comes as run events, once Claude starts on
  // it: at once, or when it's the session's turn to run. Sent again until then, in the same run,
  // it takes its own place.
  ask(request: AskRequest): Promise<SendResult>;
  // Steers a message into a run while claude works on it (see SteerRequest).
  steer(request: SteerRequest): Promise<SendResult>;
  // Stops what claude is answering in the run with the ID runId, as Esc does in Claude
  // Code. The answer then says it was stopped. Resolves with {} once claude has been
  // asked, or { error } when the run has ended.
  stop(runId: string): Promise<SendResult>;
  // Answers what Claude waits on you to allow or deny (see PermissionAnswer). Resolves with {}
  // once claude has the answer, which can take until it's the session's turn to run, or { error }
  // once claude no longer waits on it. Sent again meanwhile, it's the same answer.
  answerPermission(answer: PermissionAnswer): Promise<SendResult>;
  // Answers the questions Claude asks you (see QuestionsAnswer), as answerPermission does.
  answerQuestions(answer: QuestionsAnswer): Promise<SendResult>;
  // Runs the session of the tab with the ID tabId now, while it waits its turn, though that
  // takes its project past its limit on concurrent sessions.
  startNow(tabId: number): Promise<void>;
  // Takes back the prompt that the session of the tab with the ID tabId waits its turn with, so it
  // never goes. Resolves with {}, or { error } when it's too late, as Claude works on it.
  takeBack(tabId: number): Promise<SendResult>;
  // Stops a subagent of a run while it works (see StopAgentRequest). Resolves with {} once
  // claude has been asked, or { error } when the run has ended.
  stopAgent(request: StopAgentRequest): Promise<SendResult>;
  // Reads the end of what a command in the background has printed (see TaskRequest and
  // TaskOutput), without asking the model.
  taskOutput(request: TaskRequest): Promise<TaskOutput>;
  // Stops a command in the background (see TaskRequest), whichever answer started it.
  // Resolves with {} once claude has been asked, or { error } when it has ended.
  stopTask(request: TaskRequest): Promise<SendResult>;
  // Says what rolling a chat back would do to the files Claude changed (see
  // RollbackPreview), without changing anything.
  previewRollback(request: FileCheckpoint): Promise<RollbackPreview>;
  // Rolls a chat back (see RollbackRequest): its claude ends, with anything it runs in
  // the background, the main process forgets the tab's runs, and the files are restored
  // when restoreFiles asks. Resolves with {} once that's done, after which the chat drops
  // the turn and what came after it, or with { error } when it couldn't be, such as while
  // Claude works or when the files couldn't be restored.
  rollback(request: RollbackRequest): Promise<SendResult>;
  // Calls listener(tabId, event) for each thing that happens in a tab's runs (see
  // RunEvent).
  onRunEvent(listener: (tabId: number, event: RunEvent) => void): Unsubscribe;
  // Asks for all the main process has of the tab's runs, which comes as run events, for a
  // chat that's starting over to take them up.
  replayRuns(tabId: number): Promise<void>;
  // The IDs of the tabs whose runs the main process still has, or whose claude still
  // has work under way, such as a command in the background.
  runningTabs(): Promise<number[]>;
  // The model and effort level Claude Code's settings give, and the models claude offers
  // (see ModelOptionsAnswer), where a chat's claude works in folder, or where the app
  // started when it's left out, on the host with the ID hostId, or the local machine when
  // it's left out; with model, those it works with once that model is picked, by the name
  // claude's --model takes, as the level that the settings leave to claude depends on the
  // model. No options when claude doesn't say.
  settings(folder?: string, hostId?: number, model?: string): Promise<ModelOptionsAnswer>;
  // Calls listener(tabId, inUse) each time a chat's claude says the model and effort level
  // it works with (see SettingsInUse): as each of the chat's messages starts, and after
  // each of its turns, such as one that ran /effort; and listener(tabId) once that claude
  // has ended, as the chat's next message starts another.
  onSettings(listener: (tabId: number, inUse?: SettingsInUse) => void): Unsubscribe;
  // The slash commands the chat of the tab with the ID tabId has (see SlashCommandsLookup),
  // working in folder, or where the app started when it's left out, on the host with the ID
  // hostId, or the local machine when it's left out.
  slashCommands(tabId: number, folder?: string, hostId?: number): Promise<SlashCommandsLookup>;
  // Calls listener(tabId, commands) each time a chat's claude says its slash commands have
  // changed, as when it finds a skill.
  onSlashCommands(listener: (tabId: number, commands: SlashCommand[]) => void): Unsubscribe;
}
