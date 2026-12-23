import type { ReactNode } from 'react';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import { DemoSettings } from '@/pages/commit-actions-review/lib/demoSettings';
import { DemoChat } from './components/DemoChat';
import { DemoPanelTabs } from './components/DemoPanelTabs';

// The side panel's width for each the switches offer, written out for Tailwind.
const PANEL_WIDTHS: Record<number, string> = { 340: 'w-[340px]', 500: 'w-[500px]', 700: 'w-[700px]' };

// A chat with its side panel open, as the app draws it, as wide as the switches say (see
// DemoSettings): the window's grey edge around the chat, the end of the conversation at
// its left (see DemoChat), and the side panel at its right with what's in it (children).
// In the panel's top right corner are its coming tabs, when the switches have them, and
// the button that closes it, which does nothing here.
interface DemoWindowProps {
  children: ReactNode;
}

export function DemoWindow({ children }: DemoWindowProps) {
  const { width, tabs } = DemoSettings.useDemoSettings().switches();

  function handleToggle() {}

  return (
    <div className="flex h-[500px] rounded-[10px] border border-border bg-sidebar p-2">
      <div className="relative flex min-w-0 flex-1 overflow-hidden rounded-[12px] bg-background">
        <div className="flex min-w-0 flex-1 flex-col">
          <DemoChat />
        </div>
        <aside aria-label="Side panel" className={`relative shrink-0 border-l border-border bg-background ${PANEL_WIDTHS[width]}`}>
          {children}
          {tabs ? (
            <div className="absolute top-2 right-12 z-20">
              <DemoPanelTabs />
            </div>
          ) : null}
        </aside>
        <div className="absolute top-2 right-2 z-30">
          <SidePanelToggle open onToggle={handleToggle} />
        </div>
      </div>
    </div>
  );
}
