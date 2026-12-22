import zlib from 'node:zlib';
import { Pieces } from '../pieces.ts';
import { PngChunks } from './pngChunks.ts';
import { PngRows } from './pngRows.ts';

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

  // The image in file, a PNG.
  static decode(file: Buffer): Image {
    if (!file.subarray(0, 8).equals(Png.SIGNATURE)) throw new Error('Not a PNG file.');
    let header = { width: 0, height: 0, channels: 0 };
    const compressed: Buffer[] = [];
    const chunks = new PngChunks(file);
    while (chunks.hasNextChunk()) {
      const { type, body } = chunks.nextChunk();
      if (type === 'IHDR') header = Png.header(body);
      else if (type === 'IDAT') compressed.push(body);
      else if (type === 'IEND') break;
    }
    const { width, height, channels } = header;
    const rows = new PngRows(zlib.inflateSync(Buffer.concat(compressed)), width, channels);
    // Alpha starts at 255, opaque, for an image without it.
    const pixels = Buffer.alloc(width * height * 4, 255);
    const imageRows = new Pieces(pixels, width * 4);
    while (imageRows.hasNext()) rows.copyNextRow(imageRows.next());
    return { width, height, pixels };
  }

  // What a PNG's header (body, its IHDR chunk's) says of its image: its width and height in
  // pixels, and its channels, 3 without alpha or 4 with it. Fails for a kind of PNG that
  // decode doesn't read.
  private static header(body: Buffer) {
    const width = body.readUInt32BE(0);
    const height = body.readUInt32BE(4);
    const [depth, colourType, , , interlace] = body.subarray(8, 13);
    if (depth !== 8 || (colourType !== 2 && colourType !== 6) || interlace !== 0) {
      throw new Error(`A kind of PNG this doesn't read: bit depth ${depth}, colour type ${colourType}, interlace ${interlace}.`);
    }
    return { width, height, channels: colourType === 6 ? 4 : 3 };
  }

  // A PNG file of image, with alpha. Its rows aren't filtered, which makes a bigger file
  // than Chromium's but a simpler one, which is fine for a picture of the differences.
  static encode(image: Image) {
    const { width, height, pixels } = image;
    const rowLength = width * 4;
    // Each row's filter byte stays 0: none.
    const rows = Buffer.alloc(height * (rowLength + 1));
    const imageRows = new Pieces(pixels, rowLength);
    const fileRows = new Pieces(rows, rowLength + 1);
    while (fileRows.hasNext()) imageRows.next().copy(fileRows.next(), 1);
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
