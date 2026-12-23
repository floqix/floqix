import { Tabs } from 'radix-ui';
import type { PanelTab } from '@/pages/side-panel-tabs-review/lib/interfaces/PanelTab';

// A tab: its name in the panel's title style, 15px, grey and regular and darkening as you
// point at it, until it's the one open, near-black and semibold, as the panel's title is
// now. Each name keeps the width it has in semibold, so the tabs don't shift as one opens.
// Changes ease over 150ms. Keyboard focus shows the app's grey outline 2px out. Kept
// whole for Tailwind to find.
const TAB =
  'inline-grid shrink-0 cursor-pointer rounded-sm text-subtitle whitespace-nowrap outline-none transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=active]:text-foreground data-[state=inactive]:font-normal data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground';

// Option C's top of the panel: its title, now a row of its tabs' names (tabs), the open
// one as the title is today and the rest beside it in grey, as Figma's right sidebar has
// Design and Prototype; and under them the open tab's line (open), as the title has its
// line now. They scroll sideways once they don't fit, with no scrollbar.
//
// Its look: as the panel's top is now (see ArtifactList), the names 16px apart, the first
// 16px in, clear of the panel's button at the right; the line in 12px grey under them.
interface TitleTabsProps {
  tabs: PanelTab[];
  open: PanelTab;
}

export function TitleTabs({ tabs, open }: TitleTabsProps) {
  return (
    <div className="flex shrink-0 flex-col pt-2.5 pr-12 pb-3 pl-4">
      <Tabs.List aria-label="Side panel" className="-mx-1 -my-1 flex min-w-0 gap-4 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
        {tabs.map((tab) => (
          <Tabs.Trigger key={tab.value} value={tab.value} className={TAB}>
            <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-semibold">
              {tab.name}
            </span>
            <span className="col-start-1 row-start-1">{tab.name}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <p className="text-small text-muted-foreground">{open.line}</p>
    </div>
  );
}
