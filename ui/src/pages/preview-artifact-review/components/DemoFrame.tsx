import type { ReactNode } from 'react';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SidebarTab } from '@/components/sidebar/components/session-list/components/sidebar-tab/SidebarTab';
import { DemoSessions } from '../lib/demoSessions';

// A demo's copy of the app's window: the sidebar, with the demo's sessions under
// Sessions (see DemoSessions), each a row as the app draws one, and the session you're in
// (selectedId) selected, a click on another going to onSelect; and beside it the centre
// panel, with what the demo draws there (children). What a demo draws over the whole
// window, such as a preview over everything or a window of its own, comes in overlay,
// which sits over the window and lets clicks through, so what it draws takes them back
// itself (pointer-events-auto).
//
// Its look: the sidebar's grey, 224px wide, with the centre panel 8px in from the
// window's edges, with 10px corners, as the app's; 600px tall, and at least 960px wide,
// scrolling sideways in a narrower window rather than squeezing the chat. What overlay
// draws sits over the side panel's button too.
interface DemoFrameProps {
  selectedId: number;
  onSelect: (id: number) => void;
  children: ReactNode;
  overlay?: ReactNode;
}

export function DemoFrame({ selectedId, onSelect, children, overlay }: DemoFrameProps) {
  return (
    <div className="overflow-x-auto rounded-[12px] border border-border [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="relative flex h-[600px] min-w-[960px] overflow-hidden bg-sidebar">
        <nav aria-label="Demo sessions" className="flex w-[224px] shrink-0 flex-col">
          <SectionHeading label="Sessions" open onToggle={() => {}} />
          <div className="flex flex-col gap-0.5 px-2 pt-0.5">
            {DemoSessions.ALL.map((session) => (
              <SidebarTab
                key={session.id}
                title={session.title}
                selected={session.id === selectedId}
                lastMessageAt={session.askedAt}
                onSelect={() => onSelect(session.id)}
                onRename={() => {}}
                onDelete={() => {}}
                onMarkUnseen={() => {}}
              />
            ))}
          </div>
        </nav>
        <div className="my-2 mr-2 flex min-w-0 flex-1 overflow-hidden rounded-[10px] bg-background">{children}</div>
        {overlay ? <div className="pointer-events-none absolute inset-0 z-40">{overlay}</div> : null}
      </div>
    </div>
  );
}
