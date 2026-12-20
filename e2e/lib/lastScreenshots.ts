// The last few screenshots taken of a page, one after another, for telling when it has
// stopped changing: when they're all the same. It keeps the last one and how many in a
// row have been the same as it, so what takes the screenshots needn't count them.
export class LastScreenshots {
  // How many screenshots in a row have to be the same.
  private readonly count: number;
  private last: Buffer | undefined;
  // How many screenshots in a row, up to the last, have been the same.
  private sameInARow = 0;

  // The last count screenshots, of which none is taken yet.
  constructor(count: number) {
    this.count = count;
  }

  // Adds the screenshot taken last.
  add(screenshot: Buffer) {
    this.sameInARow = this.last?.equals(screenshot) ? this.sameInARow + 1 : 1;
    this.last = screenshot;
  }

  // Whether the last count screenshots added are all the same.
  areSame() {
    return this.sameInARow >= this.count;
  }
}
