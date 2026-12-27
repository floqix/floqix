import type { RunEvent } from './RunEvent.ts';

// All the main process has of the tab's runs has been told.
export interface ReplayedRunEvent extends RunEvent {
  type: 'replayed';
}
