import { SystemUsageBar } from '@/components/claude-input/components/chat-side-panel/components/chat-performance/components/SystemUsageBar';
import { SystemUsage } from '@/components/claude-input/components/chat-side-panel/components/chat-performance/lib/systemUsage';
import type { SessionResourceUsage } from '@/lib/bridge';
import { FigureFormat } from '@/lib/figureFormat';
import { DemoCorner } from '@/pages/side-panel-diff-review/lib/demoCorner';

const GB = 1024 ** 3;

// Made-up figures, which stay as they are.
const READING: SessionResourceUsage = {
  session: { processes: 6, cpu: 9, memory: 0.8 * GB },
  system: { cpu: 27, memory: 32 * GB, availableMemory: 17.4 * GB },
};

// The Performance tab, drawn as the app's is (see ChatPerformance).
interface DemoPerformanceProps {
  clear: keyof typeof DemoCorner.CLEAR;
}

export function DemoPerformance({ clear }: DemoPerformanceProps) {
  return (
    <div className="flex h-full flex-col">
      <header className={`flex shrink-0 flex-col pt-2.5 pb-3 pl-4 ${DemoCorner.CLEAR[clear]}`}>
        <h2 className="text-subtitle text-foreground">Performance</h2>
        <p className="text-small text-muted-foreground tabular-nums">{READING.session.processes} processes</p>
      </header>
      <div className="mx-4 flex shrink-0 flex-col gap-4 rounded-[10px] border border-border bg-card p-3">
        <SystemUsageBar title="CPU" usage={SystemUsage.cpu(READING)} format={FigureFormat.percent} />
        <SystemUsageBar title="Memory" usage={SystemUsage.memory(READING)} format={FigureFormat.bytes} />
      </div>
    </div>
  );
}
