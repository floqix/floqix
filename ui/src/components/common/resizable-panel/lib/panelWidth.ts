import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { EdgeDrag } from './edgeDrag';
import type { PanelSizing } from './PanelSizing';

// The width of a ResizablePanel: the one you set by dragging its edge, or its default,
// held between its narrowest and widest and remembered between runs in localStorage; and
// the width it shows at, which the room it leaves beside it may hold under the one set.
export class PanelWidth {
  // The width of the panel drawn in panel, sized as sizing says (see PanelSizing), for
  // the ResizablePanel that calls it: the width it shows at (shown); whether its edge is
  // being dragged (resizing); startDrag, dragTo and endDrag, for a press on its edge,
  // each move of the pointer after it and its release; and reset, which goes back to its
  // default width.
  static usePanelWidth(panel: RefObject<HTMLDivElement | null>, sizing: PanelSizing) {
    const { edge, defaultWidth, minWidth, maxWidth, roomBeside, storageKey } = sizing;
    const clamp = (value: number, widest = maxWidth) => Math.round(Math.min(widest, Math.max(minWidth, value)));
    const [width, setWidth] = useState(() => PanelWidth.saved(storageKey, defaultWidth, clamp));
    const [resizing, setResizing] = useState(false);
    const drag = useRef<EdgeDrag | null>(null);
    const room = PanelWidth.useRoom(panel, roomBeside);

    // The width it shows at while open: the width set, held within what roomBeside leaves
    // it, as its maxWidth holds it.
    const shown = roomBeside === undefined || room === null ? width : clamp(room - roomBeside, width);

    // A drag also ends if the window loses focus mid-drag, such as on Alt+Tab, when the
    // button's release may never reach us.
    useEffect(() => {
      if (!resizing) return;
      window.addEventListener('blur', endDrag);
      return () => window.removeEventListener('blur', endDrag);
    }, [resizing]);

    // A press on the edge (event) starts a drag of it. It starts from the width on
    // screen, which roomBeside may hold under the one set, so the edge moves as soon as
    // the pointer does, and goes no wider than roomBeside lets it.
    function startDrag(event: PointerEvent<HTMLElement>) {
      const box = panel.current;
      if (!box) return;
      event.preventDefault();
      const onScreen = box.getBoundingClientRect().width;
      const startWidth = Math.abs(onScreen - width) > 0.5 ? Math.round(onScreen) : width;
      const parentWidth = box.parentElement?.clientWidth;
      const widest = roomBeside === undefined || !parentWidth ? maxWidth : clamp(parentWidth - roomBeside);
      drag.current = new EdgeDrag(event, startWidth, edge, (value) => clamp(value, widest));
      setResizing(true);
    }

    // The pointer dragging the edge moved to x.
    function dragTo(x: number) {
      const next = drag.current?.widthAt(x);
      if (next !== undefined) setWidth(next);
    }

    // The drag of the edge is over. The width it set is remembered, if it moved the edge:
    // a press that doesn't saves nothing.
    function endDrag() {
      const ended = drag.current;
      if (!ended) return;
      drag.current = null;
      const set = ended.end();
      if (set !== undefined) PanelWidth.save(storageKey, set);
      setResizing(false);
    }

    function reset() {
      setWidth(defaultWidth);
      PanelWidth.save(storageKey, defaultWidth);
    }

    return { shown, resizing, startDrag, dragTo, endDrag, reset };
  }

  // How wide the panel's parent is, for roomBeside, or null until it's measured: measured
  // before the window paints, and again as it changes, while the panel has a roomBeside.
  private static useRoom(panel: RefObject<HTMLDivElement | null>, roomBeside: number | undefined) {
    const [room, setRoom] = useState<number | null>(null);
    useLayoutEffect(() => {
      const parent = panel.current?.parentElement;
      if (!parent || roomBeside === undefined) return;
      setRoom(parent.clientWidth);
      const observer = new ResizeObserver(() => setRoom(parent.clientWidth));
      observer.observe(parent);
      return () => observer.disconnect();
    }, [roomBeside]);
    return room;
  }

  // The width remembered under storageKey, held within the panel's limits (clamp), or the
  // default when none was saved.
  private static saved(storageKey: string, defaultWidth: number, clamp: (value: number) => number) {
    const saved = Number(localStorage.getItem(storageKey));
    return saved ? clamp(saved) : defaultWidth;
  }

  // Remembers width under storageKey, for the panel's next run.
  private static save(storageKey: string, width: number) {
    localStorage.setItem(storageKey, String(width));
  }
}
