import { useState } from 'react';
import { ChatWithPanel } from '@/pages/performance-tab-review/components/chat-with-panel/ChatWithPanel';
import { DemoBar } from '@/pages/performance-tab-review/components/DemoBar';
import { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { TimelineTab } from './components/TimelineTab';

// Option C working: a chat with its side panel open on the Performance tab, which shows
// the last 10 minutes on a timeline over Claude's answers (see TimelineTab), on the
// made-up session, live. The panel starts 500px wide, as it does in the app.
export function AnswerTimelineDemo() {
  const simulation = PerformanceSimulation.usePerformanceSimulation();
  const [width, setWidth] = useState(500);

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint="Point at the timeline, or at an answer to mark its stretch on it." width={width} onWidthChange={setWidth} />
      <ChatWithPanel simulation={simulation} width={width}>
        <TimelineTab simulation={simulation} />
      </ChatWithPanel>
    </div>
  );
}
