import { useState } from 'react';
import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import { DemoPanel } from '@/pages/performance-review/components/DemoPanel';
import { FoldAway } from '@/pages/performance-review/components/FoldAway';
import { PageHeading } from '@/pages/performance-review/components/PageHeading';
import { PageSections } from '@/pages/performance-review/components/PageSections';
import { CoveredTime } from '@/pages/performance-review/lib/coveredTime';
import { KeyTimeline } from '@/pages/performance-review/lib/keyTimeline';
import { SampleFigures } from '@/pages/performance-review/lib/sampleFigures';
import { KeyDetail } from './components/KeyDetail';
import { TimelineChart } from './components/TimelineChart';

// Option D, a timeline: the page opens on one chart of the time since Clear, ten seconds
// to a bar, of your slowest keys, when another chat worked, the slow frames and the app's
// CPU (see TimelineChart), with the key picked on it under it (see KeyDetail), the
// slowest to start with. The page's other sections fold away under the chart.
//
// Its look: the chart's heading as a section's on the Performance page, the chart and
// the key 12px under it, and the folded sections 40px apart.
export function TimelineDemo() {
  const figures = SampleFigures.FIGURES;
  const buckets = KeyTimeline.bucketsOf(figures);
  const [selected, setSelected] = useState(() => KeyTimeline.slowestBucket(buckets));
  const picked = buckets[selected]?.slowest;
  const keys = PerformanceStats.keySummary(figures.measures.keys, figures.measures.interactions);
  const frames = PerformanceStats.frameSummary(figures.measures.frames, figures.measures.since, figures.now);
  const typical = keys.median === null ? 'under 16 ms' : PerformanceStats.formatMs(keys.median);
  const p95 = keys.p95 === null ? 'under 16 ms' : PerformanceStats.formatMs(keys.p95);

  return (
    <DemoPanel>
      <PageHeading line={`${CoveredTime.since(figures)}. Each bar is the slowest key in 10 seconds: pick one to see what held it up.`} />
      <section aria-label="Typing over time" className="flex flex-col gap-3">
        <div className="flex flex-col gap-1 px-4">
          <h3 className="text-label font-medium text-foreground">Typing over time</h3>
          <p className="text-control text-pretty text-muted-foreground">
            {PerformanceStats.formatCount(keys.keys)} keys. Half took {typical} to show; 1 in 20 took {p95} or more, and the slowest{' '}
            {PerformanceStats.formatMs(keys.slowest)}.
          </p>
        </div>
        <TimelineChart figures={figures} buckets={buckets} selected={selected} onSelect={setSelected} />
        {picked && <KeyDetail interaction={picked} figures={figures} />}
      </section>
      <FoldAway
        title="Slow frames and React renders"
        summary={`${PerformanceStats.formatCount(frames.count)} frames over 50 ms, ${PerformanceStats.formatPercent(frames.share)} of the time, the code that ran in them, and what React rendered.`}
      >
        <PageSections names={['frames', 'renders']} figures={figures} />
      </FoldAway>
      <FoldAway title="Main process, CPU and processes" summary="How late the main process runs, its messages, the CPU over the last 2 min and each process.">
        <PageSections names={['main', 'cpu', 'processes']} figures={figures} />
      </FoldAway>
      <FoldAway title="Setup and page" summary="How the app runs, and what the page holds.">
        <PageSections names={['setup', 'page']} figures={figures} />
      </FoldAway>
    </DemoPanel>
  );
}
