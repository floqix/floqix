import type { RunEvent } from '../bridge.ts';
import type { ClaudeSettings } from './ClaudeSettings.ts';
import type { AppUpdate } from './AppUpdate.ts';

// What the main process can tell the page unasked, by channel: what each comes with.
export interface Events {
  'claude:run-event': [tabId: number, event: RunEvent];
  'claude:settings': [settings: ClaudeSettings];
  'notifications:open': [tabId: number];
  'window:maximized': [maximized: boolean];
  'updates:found': [update: AppUpdate];
}
