import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import type { Tab } from '@/lib/bridge';
import type { PagePerformance } from '@/lib/pagePerformance';

// How many elements make a page heavy to style and lay out: the browser works out each
// one's style again when something that may affect it changes.
const MANY_ELEMENTS = 50_000;

// The Page section of the Performance page: how big the page is now (page, see
// PagePerformance.pageNow): how many elements it has, every chat's included, how many
// animations are running on it, and its JavaScript's memory; and how many chats are open
// (tabs), and working.
interface PageSectionProps {
  page: ReturnType<typeof PagePerformance.pageNow>;
  tabs: Tab[];
}

export function PageSection({ page, tabs }: PageSectionProps) {
  const working = tabs.filter((tab) => tab.working).length;
  return (
    <MonitorSection title="Page" description="What the page holds now. It draws the app, every chat in it.">
      <MonitorRow
        label="Elements"
        detail="Every chat's, hidden ones too. The more there are, the longer style and layout take."
        tone={page.elements >= MANY_ELEMENTS ? 'warn' : 'normal'}
      >
        {PerformanceStats.formatCount(page.elements)}
      </MonitorRow>
      <MonitorRow label="Chats open" detail="Each chat stays open while hidden, so a reply that comes while you're elsewhere is there when you're back.">
        {PerformanceStats.formatCount(tabs.length)}
        {working > 0 && `, ${PerformanceStats.formatCount(working)} working`}
      </MonitorRow>
      <MonitorRow label="Animations running" detail="Each keeps the page drawing frames, such as a working chat's spinner.">
        {PerformanceStats.formatCount(page.animations)}
      </MonitorRow>
      {page.heapUsed !== undefined && page.heapTotal !== undefined && (
        <MonitorRow label="Memory" detail="The page's JavaScript heap in use, of what it has set aside.">
          {PerformanceStats.formatBytes(page.heapUsed)} of {PerformanceStats.formatBytes(page.heapTotal)}
        </MonitorRow>
      )}
    </MonitorSection>
  );
}
