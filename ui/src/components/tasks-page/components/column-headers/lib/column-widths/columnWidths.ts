import { useLayoutEffect, useRef, useSyncExternalStore, type PointerEvent, type RefObject } from 'react';
import { EdgeDrag } from '@/components/common/lib/edgeDrag';
import type { SortColumn } from '@/components/tasks-page/lib/taskRows';
import { ColumnLayout, type ChosenWidths } from './columnLayout';

// What the column headers draw: how wide each column is (layout), and the column whose
// edge is being dragged (resizing), or null while none is.
type Drawn = { layout: ColumnLayout; resizing: SortColumn | null };

// A drag of the edge after a column (column) under way, with the table's layout and the
// widths chosen as they were when it started.
type Drag = { column: SortColumn; edge: EdgeDrag; layout: ColumnLayout; chosen: ChosenWidths };

// The widths of the columns in the Tasks page's table: the ones you choose by dragging the
// edges between the column headers, remembered between runs in localStorage, laid out in
// the room the table has (ColumnLayout). They're the same at every width of the window:
// one that narrows squeezes the columns, and one that widens again gives back the widths
// you chose. One ColumnWidths keeps one table's, made for its column headers by
// useColumnWidths.
export class ColumnWidths {
  // Where localStorage keeps the widths chosen.
  private static readonly KEY = 'task-column-widths';

  // How much room the table has, in px, or 0 until it's measured, the widths chosen, and
  // the drag under way.
  private room = 0;
  private chosen = ColumnLayout.chosenIn(localStorage.getItem(ColumnWidths.KEY));
  private drag: Drag | null = null;
  // What's drawn, as those have it, and what to tell when it changes.
  private drawn = this.laidOut();
  private readonly listeners = new Set<() => void>();

  private constructor() {}

  // The widths of the columns of the table that header, its thead, is in, for the
  // component that calls it, made once for it, which draws them again each time they
  // change, or a drag starts or ends.
  static useColumnWidths(header: RefObject<HTMLTableSectionElement | null>) {
    const made = useRef<ColumnWidths | null>(null);
    made.current ??= new ColumnWidths();
    const widths = made.current;
    useSyncExternalStore(widths.subscribe, widths.snapshot);
    // The room is measured before the window paints, and again as it changes. It's what
    // the table sits in that's measured, as columns too wide for it would widen the table.
    useLayoutEffect(() => {
      const around = header.current?.closest('table')?.parentElement;
      if (!around) return;
      const observer = new ResizeObserver(([entry]) => widths.fitIn(entry.contentRect.width));
      observer.observe(around);
      return () => observer.disconnect();
    }, []);
    return widths;
  }

  layout() {
    return this.drawn.layout;
  }

  resizing() {
    return this.drawn.resizing;
  }

  // A press on the resize handle after column (event) starts a drag of its edge.
  startDrag(column: SortColumn, event: PointerEvent<HTMLElement>) {
    event.preventDefault();
    const { layout } = this.drawn;
    this.drag = { column, edge: new EdgeDrag(event, layout.widthOf(column), 'right', Math.round), layout, chosen: this.chosen };
    this.change();
  }

  // The pointer dragging the edge moved to x. The widths it chooses are worked out from
  // those the drag started with, so a column that made room on the way out takes it back
  // on the way back.
  readonly dragTo = (x: number) => {
    const to = this.drag?.edge.widthAt(x);
    if (!this.drag || to === undefined) return;
    const { column, layout, chosen } = this.drag;
    this.chosen = { ...chosen, ...layout.dragged(column, to) };
    this.change();
  };

  // The drag is over. The widths it chose are remembered, if it moved the edge: a press
  // that doesn't saves nothing.
  readonly endDrag = () => {
    const ended = this.drag;
    if (!ended) return;
    this.drag = null;
    if (ended.edge.end() !== undefined) this.save();
    this.change();
  };

  // Puts the columns on both sides of column's edge back to the widths they start at.
  reset(column: SortColumn) {
    const chosen = { ...this.chosen };
    for (const each of [column, this.drawn.layout.next(column)]) {
      if (each) delete chosen[each];
    }
    this.chosen = chosen;
    this.save();
    this.change();
  }

  private fitIn(room: number) {
    if (room === this.room) return;
    this.room = room;
    this.change();
  }

  private save() {
    localStorage.setItem(ColumnWidths.KEY, JSON.stringify(this.chosen));
  }

  private laidOut(): Drawn {
    return { layout: ColumnLayout.fitting(this.room, this.chosen), resizing: this.drag?.column ?? null };
  }

  private change() {
    this.drawn = this.laidOut();
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.drawn;
}
