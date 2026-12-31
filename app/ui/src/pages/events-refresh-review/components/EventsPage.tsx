import { useCallback, useEffect, useRef, useState, type ReactNode, type RefCallback } from 'react';
import { Tabs } from 'radix-ui';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { EventPanel } from '@/components/performance-monitor/components/event-panel/EventPanel';
import { MonitorTab } from '@/components/performance-monitor/components/MonitorTab';
import { MonitorTabPanel } from '@/components/performance-monitor/components/MonitorTabPanel';
import { MonitorTones } from '@/components/performance-monitor/lib/monitorTones';
import { TablePlace } from '@/components/performance-monitor/lib/table-place/tablePlace';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import type { EventReadings } from '../lib/eventReadings';
import type { ListedEvent } from '../lib/interfaces/ListedEvent';
import { EventsCard } from './EventsCard';

// The page's other tabs, by their value, with their names.
const OTHER_TABS = [
  { value: 'responsiveness', label: 'Responsiveness' },
  { value: 'processes', label: 'Processes' },
  { value: 'setup', label: 'Setup' },
];

// A demo's Performance page, open on its Events tab, as the app draws it (see PerformanceMonitor):
// the page's heading, its tabs, and the table of events, which are read (readings) while the tab is
// open. A click on an event opens its metadata in the panel beside the table, or over it where
// there's no room for both, and the rows you read stay where they are as others come in over them
// (see TablePlace). The other tabs only say that they stay as they are.
//
// What an option adds: what the table's heading ends in (heading), a bar over the table (bar), and
// something over the page (over), which gets to know what scrolls (scrollerRef) and when
// (onScroll). An option without a button of its own to try an offline host again has the row that
// says it's offline get one (reconnects).
interface EventsPageProps {
  readings: EventReadings;
  events: ListedEvent[];
  heading: ReactNode;
  bar?: ReactNode;
  over?: ReactNode;
  reconnects?: boolean;
  scrollerRef?: RefCallback<HTMLElement>;
  onScroll?: () => void;
}

export function EventsPage({ readings, events, heading, bar, over, reconnects = true, scrollerRef, onScroll }: EventsPageProps) {
  const [tab, setTab] = useState('events');
  const [openId, setOpenId] = useState<string>();
  const pageRef = useRef<HTMLDivElement>(null);
  const tooNarrow = SidePanelRoom.useTooNarrow(pageRef);
  const place = TablePlace.useTablePlace(events, openId);
  const onEvents = tab === 'events';
  const openEvent = onEvents ? events.find(({ id }) => id === openId) : undefined;

  useEffect(() => (onEvents ? readings.readWhileOpen() : undefined), [readings, onEvents]);

  const setScrollerRef = useCallback<RefCallback<HTMLDivElement>>(
    (scroller) => {
      const stopKeeping = place.ref(scroller);
      scrollerRef?.(scroller);
      return () => {
        stopKeeping?.();
        scrollerRef?.(null);
      };
    },
    [place, scrollerRef],
  );

  // Another tab is shorter than the table, so the page scrolls as you go there too.
  function handleScroll() {
    if (onEvents) place.scrolled();
    onScroll?.();
  }

  const handleToggle = useCallback(
    (id: string, row: Element) => {
      place.hold(row);
      setOpenId((current) => (current === id ? undefined : id));
    },
    [place],
  );

  function handleClosePanel() {
    place.hold();
    setOpenId(undefined);
  }

  return (
    <div ref={pageRef} className="relative flex h-full min-h-0">
      <div inert={tooNarrow && openEvent !== undefined} className="relative flex min-w-0 flex-1">
        {onEvents && over}
        <div
          ref={setScrollerRef}
          onScroll={handleScroll}
          className="@container min-w-0 flex-1 overflow-y-auto pr-8.5 pl-4 [overflow-anchor:none] [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
        >
          <div className="centre-column flex flex-col gap-10 pt-8 pb-12">
            <header className="flex flex-col gap-1">
              {/* As tall as with Clear, which the page's other tabs have here. */}
              <div className="flex h-7 items-center">
                <h4 className="text-heading text-foreground">Performance</h4>
              </div>
              <p className="text-control text-pretty text-muted-foreground">
                What makes the app slow: what you felt, what the app uses, and how it runs. Events has what the event bus received.
              </p>
            </header>
            <Tabs.Root value={tab} onValueChange={setTab} className="flex flex-col gap-4">
              <Tabs.List aria-label="What the page shows" className={`min-w-fit grid-cols-[repeat(4,minmax(max-content,1fr))] ${TabStyles.LIST}`}>
                {OTHER_TABS.map(({ value, label }) => (
                  <MonitorTab key={value} value={value} label={label} tone={MonitorTones.NORMAL} />
                ))}
                <MonitorTab value="events" label="Events" tone={MonitorTones.NORMAL} />
              </Tabs.List>
              {OTHER_TABS.map(({ value }) => (
                <MonitorTabPanel key={value} value={value} line="This tab stays as it is now.">
                  {null}
                </MonitorTabPanel>
              ))}
              <MonitorTabPanel value="events" line="Every event that the event bus has received, the newest first. Any still on the bus are at the top.">
                <EventsCard readings={readings} events={events} heading={heading} bar={bar} reconnects={reconnects} openId={openId} onToggle={handleToggle} />
              </MonitorTabPanel>
            </Tabs.Root>
          </div>
        </div>
      </div>
      {openEvent && <EventPanel event={openEvent} covering={tooNarrow} onClose={handleClosePanel} />}
    </div>
  );
}
