import type { ReactNode } from 'react';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';
import { DemoChat } from './DemoChat';
import { DemoToolbar } from './DemoToolbar';

// The side panel's width for each width the toolbar offers, written out for Tailwind.
const PANEL_WIDTHS: Record<number, string> = { 340: 'w-[340px]', 500: 'w-[500px]', 700: 'w-[700px]' };

// A chat with its side panel open, as the app draws it, under the demo's switches (see
// DemoToolbar): the window's grey edge around the chat's panel, the end of the
// conversation at its left (see DemoChat), and the side panel at its right, as wide as
// width, with a hairline at its left and what the option shows in it (children). The
// button that opens and closes the panel sits in the top right corner, pressed, as the
// panel is open, and does nothing here.
interface DemoFrameProps {
  width: number;
  joined: boolean;
  onWidthChange: (width: number) => void;
  onJoinedChange: (joined: boolean) => void;
  children: ReactNode;
}

export function DemoFrame({ width, joined, onWidthChange, onJoinedChange, children }: DemoFrameProps) {
  function handleToggle() {}

  return (
    <div className="flex flex-col gap-3">
      <DemoToolbar width={width} joined={joined} onWidthChange={onWidthChange} onJoinedChange={onJoinedChange} />
      <div className="flex h-[620px] rounded-[10px] border border-border bg-sidebar p-2">
        <div className="relative flex min-w-0 flex-1 overflow-hidden rounded-[12px] bg-background">
          <div className="flex min-w-0 flex-1 flex-col">
            <DemoChat />
          </div>
          <aside aria-label="Side panel" className={`flex shrink-0 flex-col border-l border-border bg-background ${PANEL_WIDTHS[width] ?? ''}`}>
            {children}
          </aside>
          <div className="absolute top-2 right-2 z-10">
            <SidePanelToggle open onToggle={handleToggle} />
          </div>
        </div>
      </div>
    </div>
  );
}
