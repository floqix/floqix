import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { PanelTab } from '@/pages/side-panel-tabs-review/lib/interfaces/PanelTab';

// Option A's top of the panel: its tabs (tabs) in place of its title, drawn as the app's
// tabs are on the Performance page and in Add a host (see TabStyles), a grey track with
// the open tab white and raised, and under them the open tab's line (open). Two share
// 248px evenly; more size to their names, 12px either side, and scroll sideways once they
// don't fit, with no scrollbar.
//
// Its look: the track 16px in, level with the panel's button and clear of it at the
// right, in a 44px row; the line in 12px grey under it, 16px in.
interface SegmentedTabsProps {
  tabs: PanelTab[];
  open: PanelTab;
}

export function SegmentedTabs({ tabs, open }: SegmentedTabsProps) {
  const even = tabs.length === 2;

  return (
    <div className="flex shrink-0 flex-col pb-3">
      <div className="flex h-11 items-center pr-12 pl-3">
        <div className="min-w-0 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
          <Tabs.List aria-label="Side panel" className={`${TabStyles.LIST} ${even ? 'w-[248px] grid-cols-2' : 'w-max grid-flow-col'}`}>
            {tabs.map((tab) => (
              <Tabs.Trigger key={tab.value} value={tab.value} className={`${TabStyles.TAB} px-3 whitespace-nowrap`}>
                {tab.name}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </div>
      </div>
      <p className="px-4 text-small text-muted-foreground">{open.line}</p>
    </div>
  );
}
