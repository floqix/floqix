import { Tabs } from 'radix-ui';
import type { PanelTab } from '@/pages/side-panel-tabs-review/lib/interfaces/PanelTab';

// A tab: its name in 13px medium, grey and darkening as you point at it, until it's the
// one open, near-black with a 2px near-black line under it, on the hairline under the
// tabs. Changes ease over 150ms. Keyboard focus shows the app's grey outline just inside
// it. Kept whole for Tailwind to find.
const TAB =
  'relative flex h-full shrink-0 cursor-pointer items-center rounded-sm text-control font-medium whitespace-nowrap outline-none transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=active]:text-foreground data-[state=active]:after:bg-foreground data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground';

// Option B's top of the panel: its tabs (tabs) as words in a row in place of its title,
// the open one underlined, over a hairline across the panel, as panels' tabs usually are
// (Chrome DevTools' sidebar, Carbon's line tabs, Primer's underline panels), and under
// the hairline the open tab's line (open). They scroll sideways once they don't fit, with
// no scrollbar.
//
// Its look: a 44px row, the names 20px apart, the first 16px in, level with the panel's
// button and clear of it at the right; the line in 12px grey, 10px under the hairline and
// 16px in.
interface UnderlineTabsProps {
  tabs: PanelTab[];
  open: PanelTab;
}

export function UnderlineTabs({ tabs, open }: UnderlineTabsProps) {
  return (
    <div className="flex shrink-0 flex-col gap-2.5 pb-3">
      <div className="flex h-11 border-b border-border pr-12 pl-4">
        <Tabs.List aria-label="Side panel" className="flex min-w-0 gap-5 overflow-x-auto [scrollbar-width:none]">
          {tabs.map((tab) => (
            <Tabs.Trigger key={tab.value} value={tab.value} className={TAB}>
              {tab.name}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </div>
      <p className="px-4 text-small text-muted-foreground">{open.line}</p>
    </div>
  );
}
