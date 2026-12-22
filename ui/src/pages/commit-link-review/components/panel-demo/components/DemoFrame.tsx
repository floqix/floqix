import type { ReactNode } from 'react';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';

// A chat with its side panel open, as the app draws them: the window's grey edge around
// the chat's panel, the conversation (chat) at its left and the side panel (panel) at
// its right, at its starting width, 500px, with a hairline at its left, and the button
// that opens and closes it in the top right corner, pressed, as the panel is open. The
// button does nothing here.
interface DemoFrameProps {
  chat: ReactNode;
  panel: ReactNode;
}

export function DemoFrame({ chat, panel }: DemoFrameProps) {
  function handleToggle() {}

  return (
    <div className="flex h-[500px] rounded-[10px] border border-border bg-sidebar p-2">
      <div className="relative flex min-w-0 flex-1 overflow-hidden rounded-[12px] bg-background">
        <div className="flex min-w-0 flex-1 flex-col">{chat}</div>
        <aside aria-label="Side panel" className="flex w-[500px] shrink-0 flex-col border-l border-border bg-background">
          {panel}
        </aside>
        <div className="absolute top-2 right-2 z-30">
          <SidePanelToggle open onToggle={handleToggle} />
        </div>
      </div>
    </div>
  );
}
