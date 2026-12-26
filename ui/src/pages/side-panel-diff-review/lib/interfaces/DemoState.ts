import type { DemoRun } from '../demo-session/demoRun.ts';
import type { PanelWidths } from '../panelWidths.ts';
import type { DemoCommit } from './DemoCommit.ts';
import type { PanelState } from './PanelState.ts';

// All that changes in a demo: how far Claude is (run), the room there is (widths), what the side
// panel shows beside the chat (beside) and, in a window with no room for both, over it (inPlace),
// each as you left it there, and the commits in Artifacts, the newest first.
export interface DemoState {
  run: DemoRun;
  widths: PanelWidths;
  beside: PanelState;
  inPlace: PanelState;
  commits: DemoCommit[];
}
