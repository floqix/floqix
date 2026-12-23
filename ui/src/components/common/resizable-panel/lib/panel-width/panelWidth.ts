import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type RefObject } from 'react';
import { EdgeDrag } from './edgeDrag';
import type { PanelSizing } from './PanelSizing';

// The widths set in this run, by the key each sizing's width is remembered under (see
// PanelSizing), and whether the edge is being dragged.
type Drawn = { widths: ReadonlyMap<string, number>; resizing: boolean };

// The width of a ResizablePanel: the one you set by dragging its edge, or its default,
// held between its narrowest and widest and remembered between runs in localStorage; and
// the width it shows at, which the room it leaves beside it may hold under the one set.
// A panel sized differently at times, as the chat's side panel is while it shows a
// preview, has a width set for each sizing, remembered under each one's storageKey. One
// PanelWidth keeps one panel's, made for it by usePanelWidth.
export class PanelWidth {
  // The panel's element, and how it's sized and how wide its parent is, as it last drew.
  private readonly panel: RefObject<HTMLDivElement | null>;
  private sizing: PanelSizing;
  private room: number | null = null;
  // The widths set and whether the edge is being dragged, the drag under way, and what to
  // tell when either changes.
  private drawn: Drawn = { widths: new Map(), resizing: false };
  private drag: EdgeDrag | null = null;
  private readonly listeners = new Set<() => void>();

  private constructor(panel: RefObject<HTMLDivElement | null>, sizing: PanelSizing) {
    this.panel = panel;
    this.sizing = sizing;
  }

  // The width of the panel drawn in panel, sized as sizing says (see PanelSizing), for
  // the ResizablePanel that calls it, made once for it, which draws the panel again each
  // time the width set changes, or a drag of its edge starts or ends.
  static usePanelWidth(panel: RefObject<HTMLDivElement | null>, sizing: PanelSizing) {
    const made = useRef<PanelWidth | null>(null);
    made.current ??= new PanelWidth(panel, sizing);
    const width = made.current;
    useSyncExternalStore(width.subscribe, width.snapshot);
    width.drawWith(sizing, PanelWidth.useRoom(panel, sizing.roomBeside));
    const resizing = width.resizing();

    // A drag also ends if the window loses focus mid-drag, such as on Alt+Tab, when the
    // button's release may never reach us.
    useEffect(() => {
      if (!resizing) return;
      window.addEventListener('blur', width.endDrag);
      return () => window.removeEventListener('blur', width.endDrag);
    }, [resizing]);

    return width;
  }

  // The width it shows at while open: the width set, held within what roomBeside leaves
  // it, as its maxWidth holds it.
  shown() {
    const { roomBeside } = this.sizing;
    const width = this.widthSet();
    return roomBeside === undefined || this.room === null ? width : this.clamp(this.room - roomBeside, width);
  }

  // Whether its edge is being dragged.
  resizing() {
    return this.drawn.resizing;
  }

  // A press on the edge (event) starts a drag of it. It starts from the width on
  // screen, which roomBeside may hold under the one set, so the edge moves as soon as
  // the pointer does, and goes no wider than roomBeside lets it.
  startDrag(event: PointerEvent<HTMLElement>) {
    const box = this.panel.current;
    if (!box) return;
    event.preventDefault();
    const width = this.widthSet();
    const { edge, maxWidth, roomBeside } = this.sizing;
    const onScreen = box.getBoundingClientRect().width;
    const startWidth = Math.abs(onScreen - width) > 0.5 ? Math.round(onScreen) : width;
    const parentWidth = box.parentElement?.clientWidth;
    const widest = roomBeside === undefined || !parentWidth ? maxWidth : this.clamp(parentWidth - roomBeside);
    this.drag = new EdgeDrag(event, startWidth, edge, (value) => this.clamp(value, widest));
    this.change({ resizing: true });
  }

  // The pointer dragging the edge moved to x.
  dragTo(x: number) {
    const next = this.drag?.widthAt(x);
    if (next !== undefined) this.setWidth(next);
  }

  // The drag of the edge is over. The width it set is remembered, if it moved the edge:
  // a press that doesn't saves nothing. It's an arrow function, so the window's blur can
  // end a drag too.
  readonly endDrag = () => {
    const ended = this.drag;
    if (!ended) return;
    this.drag = null;
    const set = ended.end();
    if (set !== undefined) PanelWidth.save(this.sizing.storageKey, set);
    this.change({ resizing: false });
  };

  // Back to the default width, kept as the one set.
  reset() {
    const { defaultWidth, storageKey } = this.sizing;
    this.setWidth(defaultWidth);
    PanelWidth.save(storageKey, defaultWidth);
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

  // Remembers width under storageKey, for the panel's next run.
  private static save(storageKey: string, width: number) {
    localStorage.setItem(storageKey, String(width));
  }

  // How the panel is sized, and how wide its parent is, as it draws now.
  private drawWith(sizing: PanelSizing, room: number | null) {
    this.sizing = sizing;
    this.room = room;
  }

  // The width set for the panel as it's sized now: the one you last set in this run, or
  // the one remembered.
  private widthSet() {
    return this.drawn.widths.get(this.sizing.storageKey) ?? this.savedWidth();
  }

  // Sets the width for the panel as it's sized now to width.
  private setWidth(width: number) {
    if (width === this.widthSet()) return;
    this.change({ widths: new Map(this.drawn.widths).set(this.sizing.storageKey, width) });
  }

  // The width remembered for the panel as it's sized now, held within its limits, or its
  // default when none was saved.
  private savedWidth() {
    const saved = Number(localStorage.getItem(this.sizing.storageKey));
    return saved ? this.clamp(saved) : this.sizing.defaultWidth;
  }

  // value, held between the panel's narrowest and widest, or a narrower widest.
  private clamp(value: number, widest = this.sizing.maxWidth) {
    return Math.round(Math.min(widest, Math.max(this.sizing.minWidth, value)));
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.drawn;

  // Draws the panel again when what it draws has changed: as a state set to what it
  // already holds doesn't.
  private change(what: Partial<Drawn>) {
    const next = { ...this.drawn, ...what };
    if (next.widths === this.drawn.widths && next.resizing === this.drawn.resizing) return;
    this.drawn = next;
    for (const listener of this.listeners) listener();
  }
}
