import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { MonitorTable } from '@/components/performance-monitor/components/MonitorTable';
import type { MonitorColumn } from '@/components/performance-monitor/lib/interfaces/MonitorColumn';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { PageMeasures } from '@/lib/interfaces/PageMeasures';
import type { Part } from './lib/Part';

// The React renders section of the Performance page: each part of the app that React
// rendered since the page loaded or you last cleared it (measures), named by partName,
// such as the sidebar or a chat's conversation, with how many times it rendered and its
// time in all, on average and at its slowest, the longest in all first. React reports
// renders only in its development build, which the dev server runs (devServer), so the
// built app shows none.
interface RendersSectionProps {
  measures: PageMeasures;
  devServer: boolean | undefined;
  partName: (id: string) => string;
}

export function RendersSection({ measures, devServer, partName }: RendersSectionProps) {
  const parts: Part[] = [...measures.renderTotals].map(([id, total]) => ({ id, ...total })).sort((a, b) => b.ms - a.ms);
  const columns: MonitorColumn<Part>[] = [
    { header: 'Part', cell: (part) => partName(part.id) },
    { header: 'Renders', width: 80, cell: (part) => PerformanceStats.formatCount(part.count) },
    { header: 'Time', width: 80, cell: (part) => <span className="font-medium">{PerformanceStats.formatMs(part.ms)}</span> },
    { header: 'Average', width: 80, cell: (part) => PerformanceStats.formatMs(part.ms / part.count) },
    { header: 'Slowest', width: 80, cell: (part) => PerformanceStats.formatMs(part.slowest) },
  ];

  return (
    <MonitorSection
      title="React renders"
      description="How often each part of the app rendered, and its time on it. Every chat renders, hidden ones too, so one that renders on each key or while you're in another chat slows your typing."
    >
      {parts.length > 0 ? (
        <MonitorTable label="React renders by part" columns={columns} rows={parts} rowKey={(part) => part.id} />
      ) : devServer === false ? (
        <MonitorRow
          label="React reports renders only in its development build"
          detail="Start the app with npm run dev to see them here."
        />
      ) : (
        <MonitorRow label="No renders yet" detail="Use the app, then come back here." />
      )}
    </MonitorSection>
  );
}
