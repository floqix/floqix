import type { DemoCommand } from './DemoCommand';
import type { MenuEntry } from './MenuEntry';

// What a demo's menu is given: its rows (entries), the one picked (activeKey), and where
// the slash is drawn (anchor), in pixels from the top left of the area around the text
// box, for a menu that opens at the cursor. onPoint picks a row as the pointer moves
// over it, and onPick takes one, as Tab does.
export interface MenuProps {
  entries: MenuEntry[];
  activeKey: string | undefined;
  anchor: { left: number; top: number } | undefined;
  onPoint: (key: string) => void;
  onPick: (command: DemoCommand) => void;
}
