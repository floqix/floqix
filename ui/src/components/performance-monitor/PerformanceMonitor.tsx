import { useEffect, useState } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { PerformanceReading, Tab } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { PagePerformance } from '@/lib/pagePerformance';
import { CpuSection } from './components/cpu-section/CpuSection';
import { FramesSection } from './components/FramesSection';
import { MainProcessSection } from './components/MainProcessSection';
import { MonitorRow } from './components/MonitorRow';
import { MonitorSection } from './components/MonitorSection';
import { PageSection } from './components/PageSection';
import { ProcessesSection } from './components/ProcessesSection';
import { RendersSection } from './components/renders-section/RendersSection';
import { SetupSection } from './components/SetupSection';
import { TypingSection } from './components/TypingSection';
import { PerformanceStats } from './performanceStats';

// How often the page reads the figures while it's open, in ms, and how many readings it
// keeps for the CPU graphs: two minutes' worth.
const INTERVAL_MS = 2_000;
const HISTORY = 60;

// The longest a tab's name runs in the page's tables, in characters.
const NAME_LENGTH = 32;

// What each part of a chat that React's Profilers time is called (see recordRender in
// src/lib/pagePerformance.ts, and its ids in CentrePanel and ClaudeInput).
const CHAT_PARTS: Record<string, string> = { chat: 'whole chat', conversation: 'conversation', 'text-box': 'text box' };

// The Performance page, which takes the chat's place in the panel beside the sidebar
// while it's open (see PerformanceSection in the sidebar): what could make the app slow,
// to find what makes it lag. It reads the figures every two seconds while it's open,
// what the page measures of itself (see src/lib/pagePerformance.ts) and what the main
// process measures (see PerformanceMonitor.main.ts), and shows them in sections, the
// ones about typing first:
// - Typing: how long your keys took to show, and what the time went on.
// - Slow frames: the frames that kept the page from answering you, and the code in them.
// - React renders: how often each part of the app rendered, under the dev server.
// - Main process: how late it runs, and the messages between it and the page.
// - CPU: how busy the computer and the app are, in graphs over two minutes.
// - Processes: the app's processes, each one's CPU and memory.
// - Page: how many elements, chats and animations the page has, and its memory.
// - Setup: how the app runs, such as from the dev server or with DevTools open.
// What the page measured counts from when it loaded, or from when you clear it, so you
// can clear it, use the app, such as type in a chat, and come back to see what was slow
// then. The chats' names come from tabs.
//
// When the main process doesn't answer, as one that started before this page's code was
// written can't, the page says the app needs a restart, and shows what the page measures
// of itself.
//
// Its look: sections under 14px headings, each in a white card, in one column that
// scrolls, no wider than the chat's, with the thin scrollbar of a design review.
interface PerformanceMonitorProps {
  tabs: Tab[];
}

export function PerformanceMonitor({ tabs }: PerformanceMonitorProps) {
  const pagePerformance = PagePerformance.usePagePerformance();
  const [readings, setReadings] = useState<PerformanceReading[]>([]);
  const [unanswered, setUnanswered] = useState(false);
  const [measures, setMeasures] = useState(() => pagePerformance.measures());
  const [page, setPage] = useState(PagePerformance.pageNow);
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    let open = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function read() {
      let reading: PerformanceReading | undefined;
      try {
        reading = await PagePerformance.mainMonitor()?.read();
      } catch {
        reading = undefined;
      }
      if (!open) return;
      if (reading) setReadings((list) => [...list, reading].slice(-HISTORY));
      setUnanswered(!reading);
      setMeasures(pagePerformance.measures());
      setPage(PagePerformance.pageNow());
      setNow(performance.now());
      timer = setTimeout(read, INTERVAL_MS);
    }
    read();
    return () => {
      open = false;
      clearTimeout(timer);
    };
  }, [pagePerformance]);

  function handleClear() {
    pagePerformance.clear();
    setMeasures(pagePerformance.measures());
    setNow(performance.now());
  }

  // A part of the app that React's Profilers time, by its id: the sidebar, this page, or
  // a part of a chat, named after its tab, such as 'Tab 3: conversation'.
  function partName(id: string) {
    if (id === 'sidebar') return 'Sidebar';
    if (id === 'performance') return 'This page';
    const [part, tabId] = id.split(':');
    const tab = tabs.find((each) => String(each.id) === tabId);
    const title = tab ? tab.title : `Tab ${tabId}, deleted`;
    const name = title.length > NAME_LENGTH ? `${title.slice(0, NAME_LENGTH - 1)}…` : title;
    return `${name}: ${CHAT_PARTS[part] ?? part}`;
  }

  const latest = readings.at(-1);
  const previous = readings.at(-2);
  const since = new Date(measures.sinceDate).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    // The page sits in a column that stays where it is in the window as the panels
    // beside it change (see ColumnArea.ref).
    <div
      ref={ColumnArea.ref}
      className="@container h-full overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
    >
      <div className="centre-column flex flex-col gap-10 px-6 pt-8 pb-12">
        <header className="flex flex-col gap-1 px-4">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-heading text-foreground">Performance</h1>
            <button type="button" onClick={handleClear} className={DIALOG_BUTTONS_SMALL.secondary}>
              Clear
            </button>
          </div>
          <p className="text-control text-pretty text-muted-foreground">
            Measured since {since}, {PerformanceStats.formatAgo(measures.sinceDate, Date.now())}. Clear, use the app, then come back to see what was slow.
          </p>
        </header>
        {unanswered && (
          <MonitorSection title="Main process">
            <MonitorRow
              label="The main process doesn't answer"
              detail="Restart the app to see its figures: it takes in new code for the main process only as it starts."
              tone="warn"
            />
          </MonitorSection>
        )}
        <TypingSection measures={measures} now={now} partName={partName} />
        <FramesSection measures={measures} now={now} />
        <RendersSection measures={measures} devServer={latest?.setup.devServer} partName={partName} />
        {latest && <MainProcessSection latest={latest} previous={previous} trafficStart={measures.trafficStart} />}
        <CpuSection readings={readings} slots={HISTORY} />
        {latest && <ProcessesSection latest={latest} />}
        <PageSection page={page} tabs={tabs} />
        {latest && <SetupSection latest={latest} />}
      </div>
    </div>
  );
}
