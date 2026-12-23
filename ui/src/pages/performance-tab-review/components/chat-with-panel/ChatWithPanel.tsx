import { useState } from 'react';
import type { ReactNode } from 'react';
import { Tabs } from 'radix-ui';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import { TabStyles } from '@/components/common/lib/tabStyles';
import { MonitorTab } from '@/components/performance-monitor/components/MonitorTab';
import { ContextTone } from '@/pages/performance-tab-review/lib/contextTone';
import type { PerformanceSimulation } from '@/pages/performance-tab-review/lib/performance-simulation/performanceSimulation';
import { ArtifactsTab } from './components/ArtifactsTab';
import { ChatColumn } from './components/ChatColumn';

// A tab's content: the rest of the panel's height. Keyboard users reach it with Tab from
// the tabs, which shows the app's grey outline just inside it.
const TAB_CONTENT = 'min-h-0 flex-1 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring';

// A small copy of a chat with its side panel open, as every option draws it: the chat at
// the left, on the made-up session (simulation; see ChatColumn), and the panel at the
// right, width px wide, with the panel's button in the corner. The panel's title gives way
// to its two tabs, Artifacts and Performance, drawn as the Performance page's tabs are
// (see MonitorTab), 16px in and level with the button, Performance open to start with,
// whose content is the option's (children). As on the Performance page, the tab's name
// takes a mark while a figure is worth a look: an orange triangle from 70% of the context
// window, a red circle from 90%. The panel's button and the chat do nothing here.
interface ChatWithPanelProps {
  simulation: PerformanceSimulation;
  width: number;
  children: ReactNode;
}

export function ChatWithPanel({ simulation, width, children }: ChatWithPanelProps) {
  const [tab, setTab] = useState('performance');
  const tone = ContextTone.of(simulation.context());

  function ignore() {}

  return (
    <div className="relative flex h-[640px] overflow-hidden rounded-[10px] border border-border bg-background">
      <ChatColumn simulation={simulation} />
      <aside
        aria-label="Side panel"
        style={{ width }}
        className="flex h-full shrink-0 flex-col border-l border-border bg-background transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
      >
        <Tabs.Root value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col">
          <div className="flex h-11 shrink-0 items-center pr-12 pl-4">
            <Tabs.List aria-label="Side panel" className={`${TabStyles.LIST} w-[248px] grid-cols-2`}>
              <MonitorTab value="artifacts" label="Artifacts" tone="normal" />
              <MonitorTab value="performance" label="Performance" tone={tone} />
            </Tabs.List>
          </div>
          <Tabs.Content value="artifacts" className={TAB_CONTENT}>
            <ArtifactsTab />
          </Tabs.Content>
          <Tabs.Content value="performance" className={TAB_CONTENT}>
            {children}
          </Tabs.Content>
        </Tabs.Root>
      </aside>
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open onToggle={ignore} />
      </div>
    </div>
  );
}
