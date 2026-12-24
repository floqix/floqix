import { useEffect, useEffectEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';

// Where the strip you drag and its line sit, by the edge they're on, kept whole for
// Tailwind to find. The line stops 28px inside the sidebar's top and bottom, and 20px
// inside a side panel's.
const STRIP = { left: '-left-1.5', right: '-right-1.5' };
const LINE = { left: 'inset-y-5', right: 'inset-y-7' };

// The edge you drag to resize the element it's put in, such as a panel (ResizablePanel):
// its right edge, or with edge="left" its left one. That element has a position, for the
// strip to lie on its edge, and keeps its own size. A press on the edge starts a drag of
// it (onStart), each move of the pointer after it says how far across the window it is
// (onMove), as an EdgeDrag asks for both, and the drag ends (onEnd) once you let go. A
// double-click asks for the size it started at (onReset). resizing says that the edge is
// being dragged.
//
// Its look: a 12px strip centred on the edge. At rest it draws nothing; on hover, and
// while you drag it, a soft 2px line fades in, from 90% to its full height, over 120ms.
interface ResizeEdgeProps {
  edge: keyof typeof STRIP;
  resizing: boolean;
  onStart: (event: PointerEvent<HTMLElement>) => void;
  onMove: (x: number) => void;
  onEnd: () => void;
  onReset: () => void;
}

export function ResizeEdge({ edge, resizing, onStart, onMove, onEnd, onReset }: ResizeEdgeProps) {
  // A drag also ends if the window loses focus mid-drag, such as on Alt+Tab, when the
  // button's release may never reach us, or if the edge goes, such as when Ctrl+Shift+B
  // closes the chat's side panel, which would otherwise leave the clear layer below over
  // the whole window.
  const end = useEffectEvent(onEnd);
  useEffect(() => {
    if (!resizing) return;
    const handleBlur = () => end();
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('blur', handleBlur);
      end();
    };
  }, [resizing]);

  // A press of the main button on the edge starts a drag of it.
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    onStart(event);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    onMove(event.clientX);
  }

  function handleResizeEnd() {
    onEnd();
  }

  function handleDoubleClick() {
    onReset();
  }

  return (
    <>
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
      {/* While dragging, a clear layer over the whole window keeps the resize cursor
          wherever the pointer goes and stops text being selected. It's put in the page's
          body, so nothing the edge sits in can move or clip it. */}
      {resizing && createPortal(<div className="fixed inset-0 z-50 cursor-col-resize select-none" />, document.body)}
    </>
  );
}
