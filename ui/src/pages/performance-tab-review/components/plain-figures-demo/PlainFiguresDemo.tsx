import { useState } from 'react';
import { ChatWithPanel } from '@/pages/performance-tab-review/components/chat-with-panel/ChatWithPanel';
import { DemoBar } from '@/pages/performance-tab-review/components/DemoBar';
import { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { PlainFiguresTab } from './components/PlainFiguresTab';

// Option D working: a chat with its side panel open on the Performance tab, which shows
// plain figures in the Performance page's own sections (see PlainFiguresTab), on the
// made-up session, live. The panel starts 500px wide, as it does in the app.
export function PlainFiguresDemo() {
  const simulation = PerformanceSimulation.usePerformanceSimulation();
  const [width, setWidth] = useState(500);

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint="Watch the table of processes as Claude runs the tests." width={width} onWidthChange={setWidth} />
      <ChatWithPanel simulation={simulation} width={width}>
        <PlainFiguresTab simulation={simulation} />
      </ChatWithPanel>
    </div>
  );
}
