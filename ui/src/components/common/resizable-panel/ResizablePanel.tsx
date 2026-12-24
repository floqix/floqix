import { useRef, type PointerEvent, type ReactNode } from 'react';
import { ResizeHandle } from '@/components/common/ResizeHandle';
import { PanelSlide } from './lib/panelSlide';
import { PanelWidth } from './lib/panel-width/panelWidth';

// What's in the panel sits against its edge, so it moves with that edge as the panel
// opens and closes, kept whole for Tailwind to find.
const CONTENT = { left: 'left-0', right: 'right-0' };

// How it opens and closes, or takes another sizing's width: over 300ms on a spring curve,
// its widest with it, which the room it leaves beside it sets, kept whole for Tailwind to
// find. With reduced motion it opens and closes at once.
const SLIDE =
  'transition-[width,max-width] duration-300 ease-[linear(0,0.333_12.5%,0.642_25%,0.813_37.5%,0.902_50%,0.949_62.5%,0.974_75%,0.986_87.5%,1)] motion-reduce:transition-none';

// A panel whose edge you drag to resize it (ResizeHandle): its right edge, such as the
// sidebar's, or with edge="left" its left edge, such as a side panel's (SidePanel). Its
// width in px stays between minWidth and maxWidth, a double-click on the edge goes back
// to defaultWidth, and the width is remembered between runs in localStorage, under
// storageKey. With roomBeside, it never leaves what's beside it in its parent, such as
// a list, less than roomBeside px, unless that would take it under minWidth: a window
// that narrows shrinks it, and one that widens again gives back the width you set.
// children fill the panel and draw all of it, its background too.
//
// With open, it opens and closes, such as the chat's side panel (ChatSidePanel): closed,
// it takes no room, and nothing in it takes focus or the pointer. As it closes, it slides
// out past its other edge while what's beside it widens into its room, and back as it
// opens: only then, so a drag of its edge or a window that changes width moves it at
// once. A parent that doesn't clip it shows it sliding past that edge.
//
// A panel can be sized differently at times, as the chat's side panel is while it shows
// a preview: each sizing has a storageKey of its own, under which its own width is
// remembered, and the panel slides to the new sizing's width as it takes it, as it does
// when it opens.
interface ResizablePanelProps {
  edge?: 'left' | 'right';
  open?: boolean;
  defaultWidth: number;
  minWidth: number;
  maxWidth: number;
  roomBeside?: number;
  storageKey: string;
  children: ReactNode;
}

export function ResizablePanel({
  edge = 'right',
  open = true,
  defaultWidth,
  minWidth,
  maxWidth,
  roomBeside,
  storageKey,
  children,
}: ResizablePanelProps) {
  const sliding = PanelSlide.useSliding(open, storageKey);
  const panel = useRef<HTMLDivElement>(null);
  const width = PanelWidth.usePanelWidth(panel, { edge, defaultWidth, minWidth, maxWidth, roomBeside, storageKey });
  const shown = width.shown();

  function handleResizeStart(event: PointerEvent<HTMLElement>) {
    width.startDrag(event);
  }

  function handleResizeMove(x: number) {
    width.dragTo(x);
  }

  function handleResizeEnd() {
    width.endDrag();
  }

  function handleReset() {
    width.reset();
  }

  return (
    <div
      ref={panel}
      className={`relative shrink-0 ${sliding ? SLIDE : ''}`}
      style={{
        width: open ? shown : 0,
        maxWidth: roomBeside === undefined ? undefined : `max(${minWidth}px, calc(100% - ${roomBeside}px))`,
      }}
    >
      {/* What's in it keeps the width it shows at as it slides. */}
      <div inert={!open} className={`absolute inset-y-0 ${CONTENT[edge]}`} style={{ width: shown }}>
        {children}
      </div>
      {open && (
        <ResizeHandle
          edge={edge}
          resizing={width.resizing()}
          onStart={handleResizeStart}
          onMove={handleResizeMove}
          onEnd={handleResizeEnd}
          onReset={handleReset}
        />
      )}
    </div>
  );
}
