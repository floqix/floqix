import { useRef, type ReactNode } from 'react';
import { PanelSlide } from '@/components/common/resizable-panel/lib/panelSlide';

// How a ResizablePanel opens and closes, or takes another width: over 300ms on a spring curve.
const SLIDE =
  'transition-[width] duration-300 ease-[linear(0,0.333_12.5%,0.642_25%,0.813_37.5%,0.902_50%,0.949_62.5%,0.974_75%,0.986_87.5%,1)] motion-reduce:transition-none';

// A column at the right of a demo's chat, such as the side panel, width px wide while it's open,
// which slides as the app's does (see ResizablePanel), but whose edge doesn't drag. It slides as
// it opens and closes, and as what it shows changes (showing), and takes another width at once
// when only the window does. Over the chat (covering), it's as wide as the window.
//
// Closed, it keeps what's in it (children) as it last showed it, so it's still there as it slides
// shut, and a preview's page isn't loaded again as it opens.
interface SlidingColumnProps {
  open: boolean;
  width: number;
  covering: boolean;
  showing: string;
  children: ReactNode;
}

export function SlidingColumn({ open, width, covering, showing, children }: SlidingColumnProps) {
  const sliding = PanelSlide.useSliding(open, showing);
  const lastOpen = useRef({ width, children });
  if (open) lastOpen.current = { width, children };
  const shown = lastOpen.current;

  return (
    <div
      className={`overflow-hidden ${covering ? 'absolute inset-y-0 right-0 z-20' : 'relative shrink-0'} ${sliding ? SLIDE : ''}`}
      style={{ width: open ? width : 0 }}
    >
      <div inert={!open} className="absolute inset-y-0 left-0" style={{ width: shown.width }}>
        {shown.children}
      </div>
    </div>
  );
}
