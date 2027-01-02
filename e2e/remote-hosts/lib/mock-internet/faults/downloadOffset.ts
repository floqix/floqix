// A place in a download, the byte that so many others come before, for a fault to find it in
// the chunks that the download comes in. It keeps how many bytes are still to come before it,
// so it's for one download, whose chunks it's given one after another.
export class DownloadOffset {
  // How many of the bytes still to come are before it, or less than 0 once it has come.
  private left: number;

  // after is how many bytes come before it.
  constructor(after: number) {
    this.left = after;
  }

  // Where it is in chunk, the download's next one, or nothing when it's in another.
  nextIndex(chunk: Buffer) {
    const index = this.left;
    this.left -= chunk.length;
    return index >= 0 && index < chunk.length ? index : undefined;
  }
}
