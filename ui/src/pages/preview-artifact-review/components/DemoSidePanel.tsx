import { useState, type ReactNode } from 'react';
import { SidePanelToggle } from '@/components/claude-input/components/chat-side-panel/components/SidePanelToggle';

// A demo chat's side panel, at its right, with what the demo shows in it (children), and
// the app's button in the chat's top right corner that closes and opens it. It starts
// open, as the app's opens by itself once Claude reports something. While wide, as when a
// preview opens in it, it takes most of the chat's width, the chat keeping a column
// beside it; otherwise it's 320px. The parent it sits in is a relative row, with the
// chat before it.
//
// Its look, as the app's panel: white, with a hairline at its left, its width easing over
// 300ms as the app's panel slides, and not at all under reduced motion.
interface DemoSidePanelProps {
  wide?: boolean;
  children: ReactNode;
}

export function DemoSidePanel({ wide = false, children }: DemoSidePanelProps) {
  const [open, setOpen] = useState(true);

  function toggle() {
    setOpen((was) => !was);
  }

  return (
    <>
      <aside
        aria-label="Side panel"
        className={[
          'h-full shrink-0 overflow-hidden border-border bg-background transition-[width] duration-300 ease-[linear(0,0.333_12.5%,0.642_25%,0.813_37.5%,0.902_50%,0.949_62.5%,0.974_75%,0.986_87.5%,1)] motion-reduce:transition-none',
          open ? 'border-l' : 'border-l-0',
          open ? (wide ? 'w-[68%]' : 'w-[320px]') : 'w-0',
        ].join(' ')}
      >
        <div className={`h-full ${wide ? 'w-full' : 'w-[320px]'}`}>{children}</div>
      </aside>
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open={open} onToggle={toggle} />
      </div>
    </>
  );
}
