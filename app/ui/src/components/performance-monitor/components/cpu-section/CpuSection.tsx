import { ProcessRows } from '../../lib/processRows';
import { CardSection } from '@/components/common/CardSection';
import type { PerformanceReading } from '@/lib/bridge';
import { CpuGraph } from './components/cpu-graph/CpuGraph';
import { GraphTones } from './lib/graph-tone/graphTones';

// The CPU section of the Performance page: how busy the system's cores are, under a
// heading with how many it has and their model, in two graphs side by side, over the
// readings so far (readings, the oldest first, and room for slots of them): the whole
// system's, and the app's, all its processes' and each claude's it started, with what
// runs under it, as Task Manager counts them (see ProcessRows.appCpu), each as a
// share of all the cores. They stack in one column in a narrow panel.
//
// The system's graph is orange and the app's near-black.
interface CpuSectionProps {
  readings: PerformanceReading[];
  slots: number;
}

export function CpuSection({ readings, slots }: CpuSectionProps) {
  const latest = readings.at(-1);
  if (!latest) return null;
  const system = readings.map((reading) => reading.system.cpu ?? 0);
  const app = readings.map((reading) => ProcessRows.appCpu(reading));

  return (
    <CardSection title={`CPU · ${latest.system.cores} cores`} description={latest.system.model || undefined} card={false}>
      <div className="grid gap-3 @lg:grid-cols-2">
        <CpuGraph title="System" value={system.at(-1) ?? 0} values={system} slots={slots} tone={GraphTones.SYSTEM} />
        <CpuGraph title="Floqix" value={app.at(-1) ?? 0} values={app} slots={slots} tone={GraphTones.APP} />
      </div>
    </CardSection>
  );
}
