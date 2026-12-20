// The chunks of a PNG file, read one after another, for Png.decode to find the image's
// size and data in. The file is a list of chunks, after the 8 bytes every PNG file starts
// with, each its body's length, its type, its body and a checksum. It keeps where the next
// chunk starts, so what reads the chunks needn't.
export class PngChunks {
  private readonly file: Buffer;
  // Where the next chunk starts: after the file's first 8 bytes, for the first.
  private at = 8;

  // The chunks of file, a PNG file's bytes.
  constructor(file: Buffer) {
    this.file = file;
  }

  // Whether the file goes on after the chunks read so far.
  hasNextChunk() {
    return this.at < this.file.length;
  }

  // The next chunk's type, such as IHDR, and its body.
  nextChunk() {
    const length = this.file.readUInt32BE(this.at);
    const type = this.file.toString('latin1', this.at + 4, this.at + 8);
    const body = this.file.subarray(this.at + 8, this.at + 8 + length);
    this.at += 12 + length;
    return { type, body };
  }
}
