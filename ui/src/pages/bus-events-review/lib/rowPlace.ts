// Where a row of a list was in the box that scrolls it, to put it back there once other rows have
// come in over it, or gone.
export class RowPlace {
  // Which of the list's rows it was, from 0.
  readonly index: number;
  private readonly scroller: HTMLElement;
  private readonly row: Element;
  private readonly top: number;

  constructor(scroller: HTMLElement, row: Element, index: number) {
    this.scroller = scroller;
    this.row = row;
    this.index = index;
    this.top = RowPlace.topOf(row, scroller);
  }

  // The first row in sight of those that the selector rows finds in scroller, if there's one.
  static firstInSight(scroller: HTMLElement, rows: string) {
    const all = [...scroller.querySelectorAll(rows)];
    const index = all.findIndex((row) => RowPlace.topOf(row, scroller) >= 0);
    return index === -1 ? null : new RowPlace(scroller, all[index], index);
  }

  // Scrolls so that the row is where it was, if it's still in the list.
  restore() {
    if (this.row.isConnected) this.scroller.scrollTop += RowPlace.topOf(this.row, this.scroller) - this.top;
  }

  // How far a row is under the top of scroller, in px.
  private static topOf(row: Element, scroller: HTMLElement) {
    return row.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
  }
}
