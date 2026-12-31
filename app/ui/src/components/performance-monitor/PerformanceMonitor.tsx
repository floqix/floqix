import { useCallback, useRef, useState, type RefCallback } from 'react';
import { Tabs } from 'radix-ui';
import { CardSection } from '@/components/common/CardSection';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { Tab } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import { CpuSection } from './components/cpu-section/CpuSection';
import { EventPanel } from './components/event-panel/EventPanel';
import { EventsSection } from './components/events-section/EventsSection';
import { FramesSection } from './components/FramesSection';
import { MainProcessSection } from './components/MainProcessSection';
import { MonitorRow } from './components/MonitorRow';
import { MonitorTab } from './components/MonitorTab';
import { MonitorTabPanel } from './components/MonitorTabPanel';
import { PageSection } from './components/PageSection';
import { ProcessesSection } from './components/ProcessesSection';
import { RendersSection } from './components/renders-section/RendersSection';
import { SetupSection } from './components/SetupSection';
import { TypingSection } from './components/TypingSection';
import { BusEventReadings } from './lib/bus-event-readings/busEventReadings';
import { MonitorReadings } from './lib/monitorReadings';
import { MonitorTones } from './lib/tone/monitorTones';
import { FigureFormat } from '@/lib/figureFormat';
import { PartNames } from './lib/partNames';
import { TablePlace } from './lib/table-place/tablePlace';

// The Performance page, which takes the chat's place in the panel beside the sidebar
// while it's open (see PerformanceRow in the sidebar): what could make the app slow,
// to find what makes it lag, and what the event bus received. It reads the figures every
// two seconds while it's open (see MonitorReadings), what the page measures of itself (see
// src/services/page-performance/pagePerformance.ts) and what the main process measures
// (see PerformanceMonitor.main.ts), and shows them in sections, under three tabs across
// its top, each over one stretch of time. A tab's name has an indicator after it while a
// figure it leads with is worth a look (see MonitorTones). A fourth has the events of the
// event bus. It opens on the first:
// - Responsiveness, what you felt since the page loaded or you cleared it:
//   - Typing: how long your keys took to show, and what the time went on.
//   - Long animation frames: the frames that kept the page from responding to you, and
//     the code in them.
//   - React renders: how often each part of the app rendered, under the dev server.
// - Processes, what the app uses, live:
//   - CPU: how busy the system and the app are, in graphs over two minutes.
//   - Processes: the app's processes and each claude it started, each one's CPU and memory.
//   - Main process: how late it runs, and the messages between it and the page.
// - Setup, how the app runs, now:
//   - Setup: how the app runs, such as from the dev server or with DevTools open.
//   - Page: how many DOM elements, chats and animations the page has, and its memory.
// - Events, every event that the event bus has received (see EventsSection), read as the tab
//   opens and then only as you press Refresh (see BusEventReadings). The one you click opens in
//   a panel beside the table (EventPanel), until you click it again or close the panel, and in
//   a window too narrow for both, over the page, as a host's does on the Hosts page.
// What the page measured counts from when it loaded, or from when you clear it, so you
// can clear it, use the app, such as type in a chat, and come back to see what was slow
// then. Clear leaves the events as they are, so it isn't there on their tab. The chats'
// names come from tabs.
//
// When the main process doesn't answer, as one that started before this page's code was
// written can't, the page says over the tabs that the app needs a restart, and shows what
// the page measures of itself.
//
// Its look: the app's tabs across the top (see MonitorTab), under the heading, as wide as
// each other, or in a narrow window, as wide as each one's name and indicator need; under
// them, each tab's sections under 14px headings, each in a white card, in one column that
// scrolls, as wide as the chat's, with the thin scrollbar of a design review.
interface PerformanceMonitorProps {
  tabs: Tab[];
}

export function PerformanceMonitor({ tabs }: PerformanceMonitorProps) {
  const [tab, setTab] = useState('responsiveness');
  const onEvents = tab === 'events';
  const events = BusEventReadings.useBusEventReadings(onEvents, window.performanceMonitor.readBusEvents);
  // The ID of the event you opened, which stays open as you look at another tab.
  const [openId, setOpenId] = useState<string>();
  const openEvent = onEvents ? events.find(openId) : undefined;
  const place = TablePlace.useTablePlace(events.listed(), openId);
  // The page, and whether it's too narrow for the panel beside the table.
  const pageRef = useRef<HTMLDivElement>(null);
  const tooNarrow = SidePanelRoom.useTooNarrow(pageRef);
  const figures = MonitorReadings.useMonitorReadings();
  const readings = figures.readings();
  const measures = figures.measures();
  const page = figures.page();
  const now = figures.now();

  // The page sits in a column that stays where it is in the window as the panels beside it
  // change (see ColumnArea.ref), in what scrolls the events' table too.
  const setScrollerRef = useCallback<RefCallback<HTMLDivElement>>(
    (scroller) => {
      const stopFollowing = [ColumnArea.ref(scroller), place.ref(scroller)];
      return () => stopFollowing.forEach((stop) => stop?.());
    },
    [place],
  );

  function handleClear() {
    figures.clear();
  }

  function handleScroll() {
    if (onEvents) place.scrolled();
  }

  // The rows change height as the panel opens or closes beside them, and the one you clicked
  // stays where it is.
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

  // A part of the app that React's Profilers time, by its ID, named after its tab when
  // it's a part of a chat (see PartNames.partName).
  function partName(id: string) {
    return PartNames.partName(id, tabs);
  }

  const latest = readings.at(-1);
  const previous = readings.at(-2);
  const since = new Date(measures.sinceDate).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const ago = FigureFormat.ago(measures.sinceDate, Date.now());

  return (
    <div ref={pageRef} className="relative flex h-full min-h-0">
      {/* The page sits in a column that stays where it is in the window as the panels beside it
          change (see ColumnArea.ref). On Events, the browser leaves it to TablePlace to keep the
          rows you read in place. */}
      <div
        ref={setScrollerRef}
        inert={tooNarrow && openEvent !== undefined}
        onScroll={handleScroll}
        className={`@container min-w-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] ${onEvents ? '[overflow-anchor:none]' : ''}`}
      >
        <div className="centre-column flex flex-col gap-10 pt-8 pb-12">
          <header className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-heading text-foreground">Performance</h1>
              {/* It keeps its room on Events, so the tabs stay where they are. */}
              <span className={onEvents ? 'invisible' : ''}>
                <button type="button" onClick={handleClear} className={DIALOG_BUTTONS_SMALL.secondary}>
                  Clear
                </button>
              </span>
            </div>
            <p className="text-control text-pretty text-muted-foreground">
              What makes the app slow: what you felt, what the app uses, and how it runs. Events has what the event bus received.
            </p>
          </header>
          {figures.unanswered() && (
            <CardSection title="Main process">
              <MonitorRow
                label="The main process doesn't answer"
                detail="Restart the app to see its figures: it takes in new code for the main process only as it starts."
                tone={MonitorTones.WARN}
              />
            </CardSection>
          )}
          <Tabs.Root value={tab} onValueChange={setTab} className="flex flex-col gap-4">
            <Tabs.List aria-label="What the page shows" className={`min-w-fit grid-cols-[repeat(4,minmax(max-content,1fr))] ${TabStyles.LIST}`}>
              <MonitorTab value="responsiveness" label="Responsiveness" tone={MonitorTones.responsiveness(measures, now)} />
              <MonitorTab value="processes" label="Processes" tone={MonitorTones.processes(latest)} />
              <MonitorTab value="setup" label="Setup" tone={MonitorTones.setup(page, latest)} />
              <MonitorTab value="events" label="Events" tone={MonitorTones.NORMAL} />
            </Tabs.List>
            <MonitorTabPanel
              value="responsiveness"
              line={`Since ${since}, ${ago}: how long your keys took to show, the frames that held them up, and what React rendered. Clear, use the app, then come back to see what was slow.`}
            >
              <TypingSection measures={measures} now={now} partName={partName} />
              <FramesSection measures={measures} now={now} />
              <RendersSection measures={measures} devServer={latest?.setup.devServer} partName={partName} />
            </MonitorTabPanel>
            <MonitorTabPanel
              value="processes"
              line="Live, over the last 2 min: how busy the system and the app are, each of the app's processes, and the main process, with its messages since Clear."
            >
              <CpuSection readings={readings} slots={MonitorReadings.HISTORY} />
              {latest && <ProcessesSection latest={latest} />}
              {latest && <MainProcessSection latest={latest} previous={previous} trafficStart={measures.trafficStart} />}
            </MonitorTabPanel>
            <MonitorTabPanel value="setup" line="Now: how the app runs, and what the page holds.">
              {latest && <SetupSection latest={latest} />}
              <PageSection page={page} tabs={tabs} />
            </MonitorTabPanel>
            <MonitorTabPanel value="events" line="Every event that the event bus has received, the newest first. Any still on the bus are at the top.">
              <EventsSection readings={events} openId={openId} onToggle={handleToggle} />
            </MonitorTabPanel>
          </Tabs.Root>
        </div>
      </div>
      {openEvent && <EventPanel event={openEvent} covering={tooNarrow} onClose={handleClosePanel} />}
    </div>
  );
}
