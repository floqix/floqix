import type { HostStatus, RunEvent } from '../bridge.ts';
import type { ClaudeSettings } from './ClaudeSettings.ts';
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
  'hosts:status': [id: number, status: HostStatus];
}
