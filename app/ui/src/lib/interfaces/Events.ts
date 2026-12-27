import type { HostHealth, HostStatus, HostVersion, LocalSetupState, RemoteSetupState, RunEvent, SignInState } from '../bridge.ts';
import type { ProjectAccess } from './ProjectAccess.ts';
import type { SettingsInUse } from './SettingsInUse.ts';
import type { SlashCommand } from './SlashCommand.ts';
import type { SpeechModelStatus } from './SpeechModelStatus.ts';
import type { Task } from './Task.ts';
import type { TaskContents } from './TaskContents.ts';
import type { UpdateStatus } from './UpdateStatus.ts';

// What the main process can tell the page unasked, by channel: what each comes with.
export interface Events {
  'claude:run-event': [tabId: number, event: RunEvent];
  'claude:settings': [tabId: number, inUse: SettingsInUse];
  'claude:slash-commands': [tabId: number, commands: SlashCommand[]];
  'sessions:task-changed': [taskId: number, changes: Partial<TaskContents>, number: number];
  'sessions:task-created': [task: Task, number: number];
  'sessions:tasks-deleted': [taskIds: number[], number: number];
  'sessions:access-allowed': [access: ProjectAccess, number: number];
  'notifications:open': [tabId: number];
  'window:maximized': [maximized: boolean];
  'updates:status': [status: UpdateStatus];
  'speech:model-status': [status: SpeechModelStatus];
  'hosts:local-setup': [setup: string, state: LocalSetupState];
  'hosts:remote-setup': [setup: string, state: RemoteSetupState];
  'hosts:status': [id: number, status: HostStatus];
  'hosts:health': [id: number, health: HostHealth];
  'hosts:version': [id: number, version: HostVersion, updatesItself: boolean];
  'hosts:latest-version': [version: string | null];
  'hosts:sign-in': [id: number, state: SignInState];
}
