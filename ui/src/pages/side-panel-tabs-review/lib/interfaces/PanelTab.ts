import type { ComponentType } from 'react';
import type { MynaIconsProps } from '@mynaui/icons-react';

// A tab of the side panel in the review's demos: what tells it apart (value), its name,
// its icon, the line that goes under its name, such as how many commits Claude made, and
// what it says while it has nothing to show (empty), which the Artifacts tab, the one
// with something in it, doesn't.
export interface PanelTab {
  value: string;
  name: string;
  Icon: ComponentType<MynaIconsProps>;
  line: string;
  empty?: string;
}
