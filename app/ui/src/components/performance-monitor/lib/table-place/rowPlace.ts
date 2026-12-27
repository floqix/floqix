// Where a row of a list was in the element that scrolls it, to put it back there once other rows
// have come in over it, or it or they have changed height.
export class RowPlace {
  private readonly scroller: HTMLElement;
  private readonly row: Element;
  private readonly top: number;

  constructor(scroller: HTMLElement, row: Element) {
    this.scroller = scroller;
    this.row = row;
    this.top = RowPlace.topOf(row, scroller);
  }

  // Scrolls so that the row is where it was, if it's still in the list.
  restore() {
    if (this.row.isConnected) this.scroller.scrollTop += RowPlace.topOf(this.row, this.scroller) - this.top;
  }

  // Whether any of a row shows in the element that scrolls it.
  static isInSight(row: Element, scroller: HTMLElement) {
    const { height } = row.getBoundingClientRect();
    const top = RowPlace.topOf(row, scroller);
    return row.isConnected && top + height > 0 && top < scroller.clientHeight;
  }

  // How far a row is under the top of the element that scrolls it, in px.
  static topOf(row: Element, scroller: HTMLElement) {
    return row.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
  }
}
