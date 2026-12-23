import { Tabs, Tooltip } from 'radix-ui';
import type { PanelTab } from '@/pages/side-panel-tabs-review/lib/interfaces/PanelTab';
import { IconTab } from './IconTab';

// Option D's top of the panel: its title, as it is now, naming the open tab (open), with
// the tab's line under it; and its tabs (tabs) as quiet icon buttons beside the panel's
// own button, in its top right corner, as VS Code can put a side bar's views as icons
// across its top (see IconTab).
//
// Its look: as the panel's top is now (see ArtifactList), the title in 15px semibold
// over the line in 12px grey, 16px in, cut short to fit; the buttons 2px apart, level with
// the panel's button and 12px from it.
interface IconTabsProps {
  tabs: PanelTab[];
  open: PanelTab;
}

export function IconTabs({ tabs, open }: IconTabsProps) {
  return (
    <div className="flex shrink-0 items-start gap-3 pt-2.5 pr-12 pb-3 pl-4">
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="truncate text-subtitle text-foreground">{open.name}</h2>
        <p className="truncate text-small text-muted-foreground">{open.line}</p>
      </div>
      <Tooltip.Provider delayDuration={400} disableHoverableContent>
        <Tabs.List aria-label="Side panel" className="-mt-0.5 flex shrink-0 items-center gap-0.5">
          {tabs.map((tab) => (
            <IconTab key={tab.value} tab={tab} />
          ))}
        </Tabs.List>
      </Tooltip.Provider>
    </div>
  );
}
