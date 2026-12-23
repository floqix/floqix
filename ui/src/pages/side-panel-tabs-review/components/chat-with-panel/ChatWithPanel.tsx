import type { ReactNode } from 'react';
import { Tabs } from 'radix-ui';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import type { PanelTab } from '@/pages/side-panel-tabs-review/lib/interfaces/PanelTab';
import { ArtifactsTab } from './components/ArtifactsTab';
import { ChatColumn } from './components/ChatColumn';
import { EmptyTab } from './components/EmptyTab';

// A tab's content: the rest of the panel's height. Keyboard users reach it with Tab from
// the tabs, which shows the app's grey outline just inside it.
const TAB_CONTENT = 'min-h-0 flex-1 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring';

// A small copy of a chat with its side panel open, as every option draws it: the chat at
// the left (see ChatColumn), and the panel at the right, width px wide, with the panel's
// button in the corner, 8px in, as ChatSidePanel puts it. The panel's top is the option's
// (header): its tabs, drawn its way, and the open tab's line, such as "3 commits · 1 pull
// request". Under it, the open tab (open, one of tabs' values), which the tabs change
// through onOpenChange: Artifacts shows what Claude made, as the panel lists it now (see
// ArtifactsTab), and every other tab is empty for now (see EmptyTab). The panel's button
// and the chat do nothing here.
interface ChatWithPanelProps {
  width: number;
  tabs: PanelTab[];
  open: string;
  onOpenChange: (open: string) => void;
  header: ReactNode;
}

export function ChatWithPanel({ width, tabs, open, onOpenChange, header }: ChatWithPanelProps) {
  function ignore() {}

  return (
    <div className="relative flex h-[520px] overflow-hidden rounded-[10px] border border-border bg-background">
      <ChatColumn />
      <aside
        aria-label="Side panel"
        style={{ width }}
        className="flex h-full shrink-0 flex-col border-l border-border bg-background transition-[width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
      >
        <Tabs.Root value={open} onValueChange={onOpenChange} className="flex min-h-0 flex-1 flex-col">
          {header}
          {tabs.map((tab) => (
            <Tabs.Content key={tab.value} value={tab.value} className={TAB_CONTENT}>
              {tab.empty === undefined ? <ArtifactsTab /> : <EmptyTab tab={tab} />}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </aside>
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open onToggle={ignore} />
      </div>
    </div>
  );
}
