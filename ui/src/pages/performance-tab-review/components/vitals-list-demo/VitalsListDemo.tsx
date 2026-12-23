import { useState } from 'react';
import { ChatWithPanel } from '@/pages/performance-tab-review/components/chat-with-panel/ChatWithPanel';
import { DemoBar } from '@/pages/performance-tab-review/components/DemoBar';
import { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { VitalsTab } from './components/VitalsTab';

// Option B working: a chat with its side panel open on the Performance tab, which lists
// the session's vitals a row each, each opening in place (see VitalsTab), on the made-up
// session, live. The panel starts 500px wide, as it does in the app.
export function VitalsListDemo() {
  const simulation = PerformanceSimulation.usePerformanceSimulation();
  const [width, setWidth] = useState(500);

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint="Open any row. CPU is open: see which process the tests start." width={width} onWidthChange={setWidth} />
      <ChatWithPanel simulation={simulation} width={width}>
        <VitalsTab simulation={simulation} />
      </ChatWithPanel>
    </div>
  );
}
