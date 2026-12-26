import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';

// The top right corner of a demo's side panel, and the room the top of each of its views leaves
// there for the tabs and the panel's button (see SidePanelCorner): for the two tabs the app has,
// and with a third, which is 28px wide and 2px from the next.
export class DemoCorner {
  static readonly CLEAR = { two: SidePanelCorner.CLEAR, three: 'pr-37.5' };
}
