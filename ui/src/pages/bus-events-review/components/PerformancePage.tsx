import type { ReactNode, Ref } from 'react';
import { Tabs } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { MonitorTab } from '@/components/performance-monitor/components/MonitorTab';
import { MonitorTabPanel } from '@/components/performance-monitor/components/MonitorTabPanel';
import type { DemoBus } from '../lib/demoBus';
import { EventTime } from '../lib/eventTime';

// A demo's Performance page, with Events as its fourth tab, open on it: the page's heading, Clear,
// which forgets the events too, and the tabs, with a line on what the tab shows (line, which goes
// on from since when) over what the option draws there (children). The other tabs only say that
// they stay as they are.
//
// It scrolls as the page does now, or with fills, only what the option draws in it does, which
// then has the page's height that's left. An option that keeps the list still by itself has the
// browser leave that to it (steady), as Chromium otherwise scrolls to make up for rows that come in
// over those on screen. It's out of reach (covered) while a side panel covers it.
interface PerformancePageProps {
  bus: DemoBus;
  line: string;
  fills?: boolean;
  steady?: boolean;
  covered?: boolean;
  scrollerRef?: Ref<HTMLDivElement>;
  onScroll?: () => void;
  onClear?: () => void;
  children: ReactNode;
}

export function PerformancePage({ bus, line, fills = false, steady = false, covered = false, scrollerRef, onScroll, onClear, children }: PerformancePageProps) {
  const since = `${EventTime.since(bus.since())}: ${line}`;

  function handleScroll() {
    onScroll?.();
  }

  function handleClear() {
    bus.clear();
    onClear?.();
  }

  return (
    <div
      ref={scrollerRef}
      inert={covered}
      onScroll={handleScroll}
      className={[
        '@container h-full min-w-0 flex-1 pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]',
        fills ? 'overflow-hidden' : 'overflow-y-auto',
        steady ? '[overflow-anchor:none]' : '',
      ].join(' ')}
    >
      <div className={`centre-column flex flex-col pt-8 ${fills ? 'h-full gap-6 pb-4' : 'gap-10 pb-12'}`}>
        <header className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <h4 className="text-heading text-foreground">Performance</h4>
            <button type="button" onClick={handleClear} className={DIALOG_BUTTONS_SMALL.secondary}>
              Clear
            </button>
          </div>
          <p className="text-control text-pretty text-muted-foreground">
            What makes the app slow: what you felt, what the app uses, and how it runs. Events has what's published on the event bus.
          </p>
        </header>
        <Tabs.Root defaultValue="events" className={`flex flex-col gap-4 ${fills ? 'min-h-0 flex-1' : ''}`}>
          <Tabs.List aria-label="What the page shows" className={`grid-cols-[repeat(4,minmax(max-content,1fr))] ${TabStyles.LIST}`}>
            <MonitorTab value="responsiveness" label="Responsiveness" tone="normal" />
            <MonitorTab value="processes" label="Processes" tone="normal" />
            <MonitorTab value="setup" label="Setup" tone="normal" />
            <MonitorTab value="events" label="Events" tone={bus.hasLostEvent() ? 'warn' : 'normal'} />
          </Tabs.List>
          <MonitorTabPanel value="responsiveness" line="This tab stays as it is now.">
            {null}
          </MonitorTabPanel>
          <MonitorTabPanel value="processes" line="This tab stays as it is now.">
            {null}
          </MonitorTabPanel>
          <MonitorTabPanel value="setup" line="This tab stays as it is now.">
            {null}
          </MonitorTabPanel>
          {fills ? (
            <Tabs.Content
              value="events"
              className="flex min-h-0 flex-1 flex-col gap-4 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=inactive]:hidden"
            >
              <p className="text-control text-pretty text-muted-foreground">{since}</p>
              {children}
            </Tabs.Content>
          ) : (
            <MonitorTabPanel value="events" line={since}>
              {children}
            </MonitorTabPanel>
          )}
        </Tabs.Root>
      </div>
    </div>
  );
}
