import zlib from 'node:zlib';

// An image: its width and height in pixels, and its pixels row by row from the top left,
// 4 bytes each: red, green, blue and alpha.
export type Image = { width: number; height: number; pixels: Buffer };

// Reads and writes PNG files (https://www.w3.org/TR/png-3/) as far as the screenshots
// need: 8 bits a channel, in colour, with or without alpha, and not interlaced, as
// Chromium's screenshots are. Node's zlib does the compression, so the tests need no
// packages.
export class Png {
  // The 8 bytes every PNG file starts with.
  private static readonly SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  static decode(file: Buffer): Image {
    if (!file.subarray(0, 8).equals(Png.SIGNATURE)) throw new Error('Not a PNG file.');
    let width = 0;
    let height = 0;
    let channels = 0;
    const compressed: Buffer[] = [];
    // The file is a list of chunks, each its body's length, its type, its body and a
    // checksum.
    for (let at = 8; at < file.length; ) {
      const length = file.readUInt32BE(at);
      const type = file.toString('latin1', at + 4, at + 8);
      const body = file.subarray(at + 8, at + 8 + length);
      at += 12 + length;
      if (type === 'IHDR') {
        width = body.readUInt32BE(0);
        height = body.readUInt32BE(4);
        const [depth, colourType, , , interlace] = body.subarray(8, 13);
        if (depth !== 8 || (colourType !== 2 && colourType !== 6) || interlace !== 0) {
          throw new Error(`A kind of PNG this doesn't read: bit depth ${depth}, colour type ${colourType}, interlace ${interlace}.`);
        }
        channels = colourType === 6 ? 4 : 3;
      } else if (type === 'IDAT') compressed.push(body);
      else if (type === 'IEND') break;
    }
    // Each row is a byte that names its filter, then the row's bytes, each kept as its
    // difference from a guess made from the bytes to its left and above it. Undoing that
    // in place, left to right, leaves each byte's left and upper neighbours undone already.
    const rows = zlib.inflateSync(Buffer.concat(compressed));
    const rowLength = width * channels;
    // Alpha starts at 255, opaque, for an image without it.
    const pixels = Buffer.alloc(width * height * 4, 255);
    let above: Buffer = Buffer.alloc(rowLength);
    for (let y = 0; y < height; y++) {
      const start = y * (rowLength + 1);
      const filter = rows[start];
      const row = rows.subarray(start + 1, start + 1 + rowLength);
      for (let x = 0; x < rowLength; x++) {
        const left = x < channels ? 0 : row[x - channels];
        const aboveLeft = x < channels ? 0 : above[x - channels];
        row[x] = (row[x] + Png.guess(filter, left, above[x], aboveLeft)) & 0xff;
      }
      for (let x = 0; x < width; x++) row.copy(pixels, (y * width + x) * 4, x * channels, (x + 1) * channels);
      above = row;
    }
    return { width, height, pixels };
  }

  // A PNG file of image, with alpha. Its rows aren't filtered, which makes a bigger file
  // than Chromium's but a simpler one, which is fine for a picture of the differences.
  static encode(image: Image) {
    const { width, height, pixels } = image;
    const rowLength = width * 4;
    // Each row's filter byte stays 0: none.
    const rows = Buffer.alloc(height * (rowLength + 1));
    for (let y = 0; y < height; y++) pixels.copy(rows, y * (rowLength + 1) + 1, y * rowLength, (y + 1) * rowLength);
    const header = Buffer.alloc(13);
    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header[8] = 8; // bits a channel
    header[9] = 6; // colour type: colour with alpha
    return Buffer.concat([
      Png.SIGNATURE,
      Png.chunk('IHDR', header),
      Png.chunk('IDAT', zlib.deflateSync(rows)),
      Png.chunk('IEND', Buffer.alloc(0)),
    ]);
  }

  // Paints box, its left and top edges, width and height in pixels, onto image in colour,
  // its red, green, blue and alpha, out to the whole pixels it touches, and no further
  // than the image's edges.
  static fill(image: Image, box: { left: number; top: number; width: number; height: number }, colour: number[]) {
    const left = Math.max(0, Math.floor(box.left));
    const right = Math.min(image.width, Math.ceil(box.left + box.width));
    const top = Math.max(0, Math.floor(box.top));
    const bottom = Math.min(image.height, Math.ceil(box.top + box.height));
    const row = Buffer.concat(Array.from({ length: Math.max(0, right - left) }, () => Buffer.from(colour)));
    const rows = Array.from({ length: Math.max(0, bottom - top) }, (_, index) => top + index);
    for (const y of rows) row.copy(image.pixels, (y * image.width + left) * 4);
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

  private static chunk(type: string, body: Buffer) {
    const chunk = Buffer.alloc(12 + body.length);
    chunk.writeUInt32BE(body.length, 0);
    chunk.write(type, 4, 'latin1');
    body.copy(chunk, 8);
    // The checksum covers the type and the body.
    chunk.writeUInt32BE(zlib.crc32(chunk.subarray(4, 8 + body.length)), 8 + body.length);
    return chunk;
  }
}
