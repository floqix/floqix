import { useState, type ReactNode, type Ref } from 'react';
import { Tabs } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { MonitorTab } from '@/components/performance-monitor/components/MonitorTab';
import { MonitorTabPanel } from '@/components/performance-monitor/components/MonitorTabPanel';

// The tabs that the page has now, by their value, with their names.
const TABS_NOW = { responsiveness: 'Responsiveness', processes: 'Processes', setup: 'Setup' };

// A demo's Performance page, with Events as its fourth tab, open on it: the page's heading, the
// tabs, and under them a line on what the tab shows (line) over what the option draws there
// (children). The other tabs only say that they stay as they are. Clear, which starts the page's
// measures afresh, isn't there on Events, as it doesn't delete any.
//
// It scrolls as the page does now, in the element that scrollerRef gets. The options keep the rows
// you read still by themselves (see TablePlace), so the browser leaves that to them. It's out of
// reach while a side panel covers it (covered).
interface PerformancePageProps {
  line: string;
  covered?: boolean;
  scrollerRef: Ref<HTMLDivElement>;
  onScroll: () => void;
  children: ReactNode;
}

export function PerformancePage({ line, covered = false, scrollerRef, onScroll, children }: PerformancePageProps) {
  const [tab, setTab] = useState('events');

  function handleScroll() {
    onScroll();
  }

  return (
    <div
      ref={scrollerRef}
      inert={covered}
      onScroll={handleScroll}
      className="@container h-full min-w-0 flex-1 overflow-y-auto pr-8.5 pl-4 [overflow-anchor:none] [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
    >
      <div className="centre-column flex flex-col gap-10 pt-8 pb-12">
        <header className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-heading text-foreground">Performance</h4>
            {/* It keeps its room, so the tabs stay where they are as you go from one to another. */}
            <span className={tab === 'events' ? 'invisible' : ''}>
              <button type="button" className={DIALOG_BUTTONS_SMALL.secondary}>
                Clear
              </button>
            </span>
          </div>
          <p className="text-control text-pretty text-muted-foreground">
            What makes the app slow: what you felt, what the app uses, and how it runs. Events has what the event bus received.
          </p>
        </header>
        <Tabs.Root value={tab} onValueChange={setTab} className="flex flex-col gap-4">
          <Tabs.List aria-label="What the page shows" className={`grid-cols-[repeat(4,minmax(max-content,1fr))] ${TabStyles.LIST}`}>
            {Object.entries(TABS_NOW).map(([value, label]) => (
              <MonitorTab key={value} value={value} label={label} tone="normal" />
            ))}
            <MonitorTab value="events" label="Events" tone="normal" />
          </Tabs.List>
          {Object.keys(TABS_NOW).map((value) => (
            <MonitorTabPanel key={value} value={value} line="This tab stays as it is now.">
              {null}
            </MonitorTabPanel>
          ))}
          <MonitorTabPanel value="events" line={line}>
            {children}
          </MonitorTabPanel>
        </Tabs.Root>
      </div>
    </div>
  );
}
