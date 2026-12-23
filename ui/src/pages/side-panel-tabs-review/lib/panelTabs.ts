import { Activity, FileText, Folder, GitCommit, Globe, MessageCheck } from '@mynaui/icons-react';
import type { PanelTab } from '@/pages/side-panel-tabs-review/lib/interfaces/PanelTab';

// The side panel's tabs the demos draw: the two it gets now, Artifacts and Performance,
// which is empty for now, and the six it would have once the views the app's planned
// layout gives the right sidebar come in (see "UI direction" in src/CLAUDE.md), so each
// option can be tried with as many tabs as the panel may one day hold.
export class PanelTabs {
  static readonly NOW: PanelTab[] = [
    { value: 'artifacts', name: 'Artifacts', Icon: GitCommit, line: '3 commits · 1 pull request' },
    {
      value: 'performance',
      name: 'Performance',
      Icon: Activity,
      line: 'Nothing yet',
      empty: 'How this chat’s session is doing, and what it takes from the computer, will show here.',
    },
  ];

  static readonly PLANNED: PanelTab[] = [
    ...PanelTabs.NOW,
    { value: 'summary', name: 'Summary', Icon: FileText, line: 'Not built yet', empty: 'Summary isn’t built yet.' },
    { value: 'files', name: 'Files', Icon: Folder, line: 'Not built yet', empty: 'Files isn’t built yet.' },
    { value: 'browser', name: 'Browser', Icon: Globe, line: 'Not built yet', empty: 'Browser isn’t built yet.' },
    { value: 'reviews', name: 'Reviews', Icon: MessageCheck, line: 'Not built yet', empty: 'Reviews isn’t built yet.' },
  ];

  // The tabs for how many the demo shows (count): the two now, or all six planned.
  static of(count: 'now' | 'planned') {
    return count === 'now' ? PanelTabs.NOW : PanelTabs.PLANNED;
  }
}
