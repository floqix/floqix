import type { ComponentType } from 'react';
import { Tabs } from 'radix-ui';
import { SidePanelTabs } from '@/components/claude-input/components/chat-side-panel/components/SidePanelTabs';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import type { SessionName } from '@/pages/session-hardware-review/lib/session-simulation/sessionScripts';
import { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';
import { ChatColumn } from './components/ChatColumn';

// A small copy of a chat with its side panel open on the Performance tab, as every option
// draws it: the chat at the left, on the simulated session called session (see ChatColumn),
// and the panel at the right, width px wide, with the app's own tabs and button in its
// corner, where ChatSidePanel puts them, and the option's tab under them (Tab), on the
// same session. The tabs and the button do nothing here.
interface ChatWithPanelProps {
  session: SessionName;
  width: number;
  Tab: ComponentType<{ simulation: SessionSimulation }>;
}

export function ChatWithPanel({ session, width, Tab }: ChatWithPanelProps) {
  const simulation = SessionSimulation.useSessionSimulation(session);

  function ignore() {}

  return (
    <div className="relative flex h-[640px] overflow-hidden rounded-[10px] border border-border bg-background">
      <ChatColumn session={session} parts={simulation.parts()} />
      <aside
        aria-label="Side panel"
        style={{ width }}
        className="relative h-full shrink-0 border-l border-border bg-background transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
      >
        <Tabs.Root value="performance" onValueChange={ignore} className="h-full">
          <div className="absolute top-2 right-12 z-20">
            <SidePanelTabs />
          </div>
          <Tabs.Content value="performance" className="h-full outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
            <Tab simulation={simulation} />
          </Tabs.Content>
        </Tabs.Root>
      </aside>
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open onToggle={ignore} />
      </div>
    </div>
  );
}
