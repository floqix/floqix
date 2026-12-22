import { Fragment } from 'react';
import { CpuSection } from '@/components/performance-monitor/components/cpu-section/CpuSection';
import { FramesSection } from '@/components/performance-monitor/components/FramesSection';
import { MainProcessSection } from '@/components/performance-monitor/components/MainProcessSection';
import { PageSection } from '@/components/performance-monitor/components/PageSection';
import { ProcessesSection } from '@/components/performance-monitor/components/ProcessesSection';
import { RendersSection } from '@/components/performance-monitor/components/renders-section/RendersSection';
import { SetupSection } from '@/components/performance-monitor/components/SetupSection';
import { TypingSection } from '@/components/performance-monitor/components/TypingSection';
import { MonitorReadings } from '@/components/performance-monitor/lib/monitorReadings';
import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import type { Figures } from '@/pages/performance-review/lib/interfaces/Figures';

// The Performance page's sections, by name.
type SectionName = 'typing' | 'frames' | 'renders' | 'main' | 'cpu' | 'processes' | 'page' | 'setup';

// Some of the Performance page's sections (names), in the order given, each drawn by the
// page's own component from the figures, exactly as the page draws it now, 40px apart.
interface PageSectionsProps {
  names: SectionName[];
  figures: Figures;
}

export function PageSections({ names, figures }: PageSectionsProps) {
  const latest = figures.readings.at(-1);
  const previous = figures.readings.at(-2);

  // A part of the app that React's Profilers time, named after its chat (see
  // PerformanceStats.partName).
  function partName(id: string) {
    return PerformanceStats.partName(id, figures.tabs);
  }

  function section(name: SectionName) {
    switch (name) {
      case 'typing':
        return <TypingSection measures={figures.measures} now={figures.now} partName={partName} />;
      case 'frames':
        return <FramesSection measures={figures.measures} now={figures.now} />;
      case 'renders':
        return <RendersSection measures={figures.measures} devServer={latest?.setup.devServer} partName={partName} />;
      case 'main':
        return latest && <MainProcessSection latest={latest} previous={previous} trafficStart={figures.measures.trafficStart} />;
      case 'cpu':
        return <CpuSection readings={figures.readings} slots={MonitorReadings.HISTORY} />;
      case 'processes':
        return latest && <ProcessesSection latest={latest} />;
      case 'page':
        return <PageSection page={figures.page} tabs={figures.tabs} />;
      case 'setup':
        return latest && <SetupSection latest={latest} />;
    }
  }

  return (
    <div className="flex flex-col gap-10">
      {names.map((name) => (
        <Fragment key={name}>{section(name)}</Fragment>
      ))}
    </div>
  );
}
