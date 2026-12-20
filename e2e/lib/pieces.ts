// A buffer's pieces of one size, one after another from its start, for walking an image's
// rows, or a row's pixels, without sums on an index. Each piece is a view of the buffer, so
// what's written to it goes in the buffer. It keeps where the next piece starts, so what
// walks the pieces needn't.
export class Pieces {
  private readonly buffer: Buffer;
  private readonly size: number;
  // Where the next piece starts.
  private at = 0;

  // The pieces of buffer, size bytes each, the last with as many as are left.
  constructor(buffer: Buffer, size: number) {
    this.buffer = buffer;
    this.size = size;
  }

  // Whether any of the buffer is left after the pieces taken so far.
  hasNext() {
    return this.at < this.buffer.length;
  }

  // The next piece, which is empty once the buffer has none left.
  next() {
    const piece = this.buffer.subarray(this.at, this.at + this.size);
    this.at += this.size;
    return piece;
  }
}
