import { useRef, type ReactNode } from 'react';
import { FrameWidth } from '@/pages/side-panel-diff-review/components/demo-stage/lib/frameWidth';
import type { WindowSize } from '@/pages/side-panel-diff-review/lib/interfaces/WindowSize';
import { PanelWidths } from '@/pages/side-panel-diff-review/lib/panelWidths';
import { StagePicks } from '@/pages/side-panel-diff-review/lib/stagePicks';

// The centre panel of a window (size), with what's in it (children) laid out at its true size, then
// drawn smaller where the page has less room than that. The grey frame around it is as tall as the
// tallest of the windows to pick from, so the page stays put as you pick another.
interface ScaledWindowProps {
  size: WindowSize;
  children: ReactNode;
}

export function ScaledWindow({ size, children }: ScaledWindowProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const frameWidth = FrameWidth.useFrameWidth(frameRef);
  const { room } = new PanelWidths(size.width);
  const scale = scaleOf(size);

  // How much smaller a window is drawn, 1 when it fits as it is.
  function scaleOf({ width }: WindowSize) {
    return Math.min(1, frameWidth / new PanelWidths(width).room);
  }

  return (
    <div
      ref={frameRef}
      className="flex items-center justify-center overflow-hidden rounded-[10px] bg-block-header"
      style={{ height: Math.max(...StagePicks.WINDOWS.map((each) => each.height * scaleOf(each))) }}
    >
      <div className="relative shrink-0 overflow-hidden rounded-[10px]" style={{ width: room * scale, height: size.height * scale }}>
        <div className="absolute top-0 left-0 origin-top-left" style={{ width: room, height: size.height, transform: `scale(${scale})` }}>
          {children}
        </div>
        {/* The window's edge, over what's in it, which takes no room from it. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 rounded-[10px] border border-border-strong" />
      </div>
    </div>
  );
}
