import { useState } from 'react';
import { ChatWithPanel } from '@/pages/performance-tab-review/components/chat-with-panel/ChatWithPanel';
import { DemoBar } from '@/pages/performance-tab-review/components/DemoBar';
import { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { StatTilesTab } from './components/StatTilesTab';

// Option A working: a chat with its side panel open on the Performance tab, which shows
// the session's figures on cards, then its processes' graphs (see StatTilesTab), on the
// made-up session, live. The panel starts 500px wide, as it does in the app.
export function StatTilesDemo() {
  const simulation = PerformanceSimulation.usePerformanceSimulation();
  const [width, setWidth] = useState(500);

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint="Watch the CPU graph climb as Claude runs the tests. Try 340 px." width={width} onWidthChange={setWidth} />
      <ChatWithPanel simulation={simulation} width={width}>
        <StatTilesTab simulation={simulation} />
      </ChatWithPanel>
    </div>
  );
}
