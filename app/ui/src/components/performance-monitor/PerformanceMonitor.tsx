import { Tabs } from 'radix-ui';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { Tab } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { CpuSection } from './components/cpu-section/CpuSection';
import { FramesSection } from './components/FramesSection';
import { MainProcessSection } from './components/MainProcessSection';
import { MonitorRow } from './components/MonitorRow';
import { MonitorSection } from './components/MonitorSection';
import { MonitorTab } from './components/MonitorTab';
import { MonitorTabPanel } from './components/MonitorTabPanel';
import { PageSection } from './components/PageSection';
import { ProcessesSection } from './components/ProcessesSection';
import { RendersSection } from './components/renders-section/RendersSection';
import { SetupSection } from './components/SetupSection';
import { TypingSection } from './components/TypingSection';
import { MonitorReadings } from './lib/monitorReadings';
import { MonitorTones } from './lib/monitorTones';
import { FigureFormat } from '@/lib/figureFormat';
import { PartNames } from './lib/partNames';

// The Performance page, which takes the chat's place in the panel beside the sidebar
// while it's open (see PerformanceRow in the sidebar): what could make the app slow,
// to find what makes it lag. It reads the figures every two seconds while it's open (see
// MonitorReadings), what the page measures of itself (see
// src/services/page-performance/pagePerformance.ts) and what the main process measures
// (see PerformanceMonitor.main.ts), and shows them in sections, under three tabs across
// its top, as a task manager has them, each over one stretch of time. A tab's name has an
// indicator after it while a figure it leads with is worth a look (see MonitorTones). It
// opens on the first:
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
// What the page measured counts from when it loaded, or from when you clear it, so you
// can clear it, use the app, such as type in a chat, and come back to see what was slow
// then. The chats' names come from tabs.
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
  const figures = MonitorReadings.useMonitorReadings();
  const readings = figures.readings();
  const measures = figures.measures();
  const page = figures.page();
  const now = figures.now();

  function handleClear() {
    figures.clear();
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
    // The page sits in a column that stays where it is in the window as the panels
    // beside it change (see ColumnArea.ref).
    <div
      ref={ColumnArea.ref}
      className="@container h-full overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
    >
      <div className="centre-column flex flex-col gap-10 pt-8 pb-12">
        <header className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-heading text-foreground">Performance</h1>
            <button type="button" onClick={handleClear} className={DIALOG_BUTTONS_SMALL.secondary}>
              Clear
            </button>
          </div>
          <p className="text-control text-pretty text-muted-foreground">
            What makes the app slow, under three tabs: what you felt, what the app uses, and how it runs.
          </p>
        </header>
        {figures.unanswered() && (
          <MonitorSection title="Main process">
            <MonitorRow
              label="The main process doesn't answer"
              detail="Restart the app to see its figures: it takes in new code for the main process only as it starts."
              tone="warn"
            />
          </MonitorSection>
        )}
        <Tabs.Root defaultValue="responsiveness" className="flex flex-col gap-4">
          <Tabs.List aria-label="What the page shows" className={`grid-cols-[repeat(3,minmax(max-content,1fr))] ${TabStyles.LIST}`}>
            <MonitorTab value="responsiveness" label="Responsiveness" tone={MonitorTones.responsiveness(measures, now)} />
            <MonitorTab value="processes" label="Processes" tone={MonitorTones.processes(latest)} />
            <MonitorTab value="setup" label="Setup" tone={MonitorTones.setup(latest, page)} />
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
        </Tabs.Root>
      </div>
    </div>
  );
}
