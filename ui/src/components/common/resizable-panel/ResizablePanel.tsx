import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import type { Drag } from './lib/Drag';

// Gets a saved width back from localStorage, held within the limits, or the default
// when none was saved.
function savedWidth(storageKey: string, defaultWidth: number, clamp: (value: number) => number) {
  const saved = Number(localStorage.getItem(storageKey));
  return saved ? clamp(saved) : defaultWidth;
}

// Where the strip you drag and its line sit, by the edge they're on, kept whole for
// Tailwind to find. The line stops 28px inside the sidebar's top and bottom, and 20px
// inside a side panel's.
const STRIP = { left: '-left-1.5', right: '-right-1.5' };
const LINE = { left: 'inset-y-5', right: 'inset-y-7' };

// What's in the panel sits against its edge, so it moves with that edge as the panel
// opens and closes, kept whole for Tailwind to find.
const CONTENT = { left: 'left-0', right: 'right-0' };

// How it opens and closes: over 300ms on a spring curve, kept whole for Tailwind to
// find. With reduced motion it opens and closes at once.
const SLIDE =
  'transition-[width] duration-300 ease-[linear(0,0.333_12.5%,0.642_25%,0.813_37.5%,0.902_50%,0.949_62.5%,0.974_75%,0.986_87.5%,1)] motion-reduce:transition-none';

// A panel whose edge you drag to resize it: its right edge, such as the sidebar's, or
// with edge="left" its left edge, such as a side panel's (SidePanel). Its width in px
// stays between minWidth and maxWidth, a double-click on the edge goes back to
// defaultWidth, and the width is remembered between runs in localStorage, under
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
// The edge is a 12px strip centred on it. At rest it draws nothing; on hover a soft
// 2px line fades in, from 90% to its full height, over 120ms.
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
  const clamp = (value: number, widest = maxWidth) => Math.round(Math.min(widest, Math.max(minWidth, value)));
  const [width, setWidth] = useState(() => savedWidth(storageKey, defaultWidth, clamp));
  const [resizing, setResizing] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  // How wide its parent is, for roomBeside (see shown), or null until it's measured.
  const [room, setRoom] = useState<number | null>(null);
  // Whether it's sliding: from the moment it opens or closes (shownOpen tells) until a
  // little after the slide ends.
  const [shownOpen, setShownOpen] = useState(open);
  const [sliding, setSliding] = useState(false);
  if (open !== shownOpen) {
    setShownOpen(open);
    setSliding(true);
  }

  // The width it shows at while open: the width set, held within what roomBeside leaves
  // it, as its maxWidth below holds it. What's in it keeps that width as it slides.
  const shown = roomBeside === undefined || room === null ? width : clamp(room - roomBeside, width);

  // Its parent's width, measured before the window paints, and again as it changes.
  useLayoutEffect(() => {
    const parent = panel.current?.parentElement;
    if (!parent || roomBeside === undefined) return;
    setRoom(parent.clientWidth);
    const observer = new ResizeObserver(() => setRoom(parent.clientWidth));
    observer.observe(parent);
    return () => observer.disconnect();
  }, [roomBeside]);

  useEffect(() => {
    if (!sliding) return;
    const timer = window.setTimeout(() => setSliding(false), 400);
    return () => window.clearTimeout(timer);
  }, [sliding, shownOpen]);

  // A drag also ends if the window loses focus mid-drag, such as on Alt+Tab, when the
  // button's release may never reach us.
  useEffect(() => {
    if (!resizing) return;
    window.addEventListener('blur', handleResizeEnd);
    return () => window.removeEventListener('blur', handleResizeEnd);
  }, [resizing]);

  // The edge keeps up with the pointer however fast it moves, in either direction. The
  // handle captures the pointer, so every move reaches it even over the panel's content
  // or outside the window, and each move sets the width from where the drag started
  // instead of adding up small steps. The drag starts from the width on screen, which
  // roomBeside may hold under the one set, so the edge moves as soon as the pointer does.
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    const box = panel.current;
    if (event.button !== 0 || !box) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const shown = box.getBoundingClientRect().width;
    const startWidth = Math.abs(shown - width) > 0.5 ? Math.round(shown) : width;
    const room = box.parentElement?.clientWidth;
    drag.current = {
      handle: event.currentTarget,
      pointerId: event.pointerId,
      startX: event.clientX,
      startWidth,
      widest: roomBeside === undefined || !room ? maxWidth : clamp(room - roomBeside),
      width: startWidth,
      changed: false,
    };
    setResizing(true);
  }

  // Dragging the left edge to the left widens the panel, as does dragging the right edge
  // to the right.
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current) return;
    const delta = edge === 'left' ? current.startX - event.clientX : event.clientX - current.startX;
    const next = clamp(current.startWidth + delta, current.widest);
    if (!current.changed && next === current.startWidth) return;
    current.changed = true;
    current.width = next;
    setWidth(next);
  }

  // A press that doesn't move the edge saves nothing.
  function handleResizeEnd() {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    if (current.handle.hasPointerCapture(current.pointerId)) {
      current.handle.releasePointerCapture(current.pointerId);
    }
    if (current.changed) localStorage.setItem(storageKey, String(current.width));
    setResizing(false);
  }

  function handleDoubleClick() {
    setWidth(defaultWidth);
    localStorage.setItem(storageKey, String(defaultWidth));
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
      <div inert={!open} className={`absolute inset-y-0 ${CONTENT[edge]}`} style={{ width: shown }}>
        {children}
      </div>
      {open && (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handleResizeEnd}
          onPointerCancel={handleResizeEnd}
          onLostPointerCapture={handleResizeEnd}
          onDoubleClick={handleDoubleClick}
          className={`group/resize absolute inset-y-0 z-10 w-3 cursor-col-resize touch-none ${STRIP[edge]}`}
        >
          <div
            className={[
              'pointer-events-none absolute left-1/2 w-0.5 -translate-x-1/2 scale-y-90 bg-linear-to-b from-transparent via-resize-line to-transparent opacity-0 transition-[opacity,scale] duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/resize:scale-y-100 group-hover/resize:opacity-100 motion-reduce:transition-none',
              LINE[edge],
            ].join(' ')}
          />
        </div>
      )}
      {/* While dragging, a clear layer over the whole window keeps the resize cursor
          wherever the pointer goes and stops text being selected. */}
      {resizing && <div className="fixed inset-0 z-50 cursor-col-resize select-none" />}
    </div>
  );
}
