import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { PerformanceReading } from '@/lib/bridge';
import { CpuGraph } from './components/cpu-graph/CpuGraph';

// The CPU section of the Performance page: how busy the computer's cores are, under a
// heading with how many it has and their model, in two graphs side by side, over the
// readings so far (readings, the oldest first, and room for slots of them): the whole
// computer's, and the app's, all its processes' and each claude's it started, with what
// runs under it, as Task Manager counts them (see PerformanceStats.appCpu), each as a
// share of all the cores. They stack in one column in a narrow panel.
//
// The computer's graph is orange and the app's near-black.
interface CpuSectionProps {
  readings: PerformanceReading[];
  slots: number;
}

export function CpuSection({ readings, slots }: CpuSectionProps) {
  const latest = readings.at(-1);
  if (!latest) return null;
  const computer = readings.map((reading) => reading.computer.cpu ?? 0);
  const app = readings.map((reading) => PerformanceStats.appCpu(reading));

  return (
    <MonitorSection title={`CPU · ${latest.computer.cores} cores`} description={latest.computer.model || undefined} card={false}>
      <div className="grid gap-3 @lg:grid-cols-2">
        <CpuGraph title="This computer" value={computer.at(-1) ?? 0} values={computer} slots={slots} tone="computer" />
        <CpuGraph title="Floqix" value={app.at(-1) ?? 0} values={app} slots={slots} tone="app" />
      </div>
    </MonitorSection>
  );
}
