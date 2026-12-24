import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { MonitorTones } from '@/components/performance-monitor/lib/monitorTones';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { Tab } from '@/lib/bridge';
import { FigureFormat } from '@/lib/figureFormat';
import type { PageNow } from '@/lib/interfaces/PageNow';

// The Page section of the Performance page: how big the page is now (page, see
// PagePerformance.pageNow): how many DOM elements it has, every chat's included, how many
// animations are running on it, and its JavaScript's memory; and how many chats are open
// (tabs), and working.
interface PageSectionProps {
  page: PageNow;
  tabs: Tab[];
}

export function PageSection({ page, tabs }: PageSectionProps) {
  const working = tabs.filter((tab) => tab.working).length;
  return (
    <MonitorSection title="Page" description="What the page holds now. It draws the app, every chat in it.">
      <MonitorRow
        label="DOM elements"
        detail="Every chat's, hidden ones too. The more there are, the longer style and layout take."
        tone={MonitorTones.elements(page.elements)}
      >
        {PerformanceStats.formatCount(page.elements)}
      </MonitorRow>
      <MonitorRow label="Chats open" detail="Each chat stays open while hidden, so a reply that comes while you're elsewhere is there when you're back.">
        {PerformanceStats.formatCount(tabs.length)}
        {working > 0 && `, ${PerformanceStats.formatCount(working)} working`}
      </MonitorRow>
      <MonitorRow label="Animations running" detail="Each keeps the page drawing frames, such as a working session's spinner.">
        {PerformanceStats.formatCount(page.animations)}
      </MonitorRow>
      {page.heapUsed !== undefined && page.heapTotal !== undefined && (
        <MonitorRow label="Memory" detail="The page's JavaScript heap in use, of what it has allocated.">
          {FigureFormat.bytes(page.heapUsed)} of {FigureFormat.bytes(page.heapTotal)}
        </MonitorRow>
      )}
    </MonitorSection>
  );
}
