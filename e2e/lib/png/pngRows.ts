import { Pieces } from '../pieces.ts';

// The rows of a PNG's image, from its image data once inflated, for Png.decode to copy
// into the image's pixels one after another. Each row is a byte that names its filter,
// then the row's bytes, each kept as its difference from a guess made from the bytes to
// its left and above it. Undoing that in place, left to right, leaves each byte's left and
// upper neighbours undone already. It keeps where the next row starts and the row above
// it, so what copies the rows needn't.
export class PngRows {
  // The rows as the data has them, each with its filter's byte first.
  private readonly filtered: Pieces;
  // How many bytes each pixel has: 3 for red, green and blue, or 4 with alpha.
  private readonly channels: number;
  // The row above the next, undone, which is all 0 above the first.
  private above: Buffer;

  // The rows of data, an image's data once inflated, width pixels wide, of channels bytes
  // each.
  constructor(data: Buffer, width: number, channels: number) {
    this.filtered = new Pieces(data, width * channels + 1);
    this.channels = channels;
    this.above = Buffer.alloc(width * channels);
  }

  // Copies the next row, undone, into row, a row of an image with 4 bytes to a pixel, each
  // pixel into the first of its 4 bytes, which leaves alpha as it is for one without it.
  copyNextRow(row: Buffer) {
    const from = new Pieces(this.undoNext(), this.channels);
    const to = new Pieces(row, 4);
    while (to.hasNext()) from.next().copy(to.next());
  }

  // The next row, its filter undone in place.
  private undoNext() {
    const filtered = this.filtered.next();
    const filter = filtered[0];
    const row = filtered.subarray(1);
    const channels = this.channels;
    for (const x of row.keys()) {
      const left = x < channels ? 0 : row[x - channels];
      const aboveLeft = x < channels ? 0 : this.above[x - channels];
      row[x] = (row[x] + PngRows.guess(filter, left, this.above[x], aboveLeft)) & 0xff;
    }
    this.above = row;
    return row;
  }

  // What filter guesses for a byte, from the bytes to its left, above it, and above
  // and to the left.
  private static guess(filter: number, left: number, above: number, aboveLeft: number) {
    switch (filter) {
      case 0: // None
        return 0;
      case 1: // Sub
        return left;
      case 2: // Up
        return above;
      case 3: // Average
        return (left + above) >> 1;
      case 4: {
        // Paeth: whichever of the three is closest to left + above - aboveLeft.
        const estimate = left + above - aboveLeft;
        const fromLeft = Math.abs(estimate - left);
        const fromAbove = Math.abs(estimate - above);
        const fromAboveLeft = Math.abs(estimate - aboveLeft);
        if (fromLeft <= fromAbove && fromLeft <= fromAboveLeft) return left;
        return fromAbove <= fromAboveLeft ? above : aboveLeft;
      }
      default:
        throw new Error(`A PNG row with a filter this doesn't know: ${filter}.`);
    }
  }
}
