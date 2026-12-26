import type { WindowSize } from './WindowSize.ts';

// What the side panel shows as a demo starts.
export type PanelStart = 'closed' | 'artifacts' | 'preview' | 'performance';

// What's picked over the demos, for all of them: what the side panel shows as they start (start),
// and the window they're in (size).
export interface StagePick {
  start: PanelStart;
  size: WindowSize;
}
