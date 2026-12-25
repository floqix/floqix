import type { HostStatus, LocalSetupState, RemoteSetupState, RunEvent, SignInState } from '../bridge.ts';
import type { ClaudeSettings } from './ClaudeSettings.ts';
import type { LinuxSetupState } from './LinuxSetupState.ts';
import type { SkillSync } from './SkillSync.ts';
import type { SpeechModelStatus } from './SpeechModelStatus.ts';
import type { Task } from './Task.ts';
import type { UpdateStatus } from './UpdateStatus.ts';

// What the main process can tell the page unasked, by channel: what each comes with.
export interface Events {
  'claude:run-event': [tabId: number, event: RunEvent];
  'claude:settings': [settings: ClaudeSettings];
  'sessions:task-status': [taskId: number, status: Task['status']];
  'notifications:open': [tabId: number];
  'window:maximized': [maximized: boolean];
  'updates:status': [status: UpdateStatus];
  'speech:model-status': [status: SpeechModelStatus];
  'hosts:local-setup': [setup: string, state: LocalSetupState];
  'hosts:remote-setup': [setup: string, state: RemoteSetupState];
  'hosts:linux-setup': [setupId: string, state: LinuxSetupState];
  'hosts:status': [id: number, status: HostStatus];
  'hosts:sign-in': [id: number, state: SignInState];
  'skills:syncs': [syncs: SkillSync[]];
}
