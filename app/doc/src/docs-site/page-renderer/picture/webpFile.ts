// An image in the WebP format (https://developers.google.com/speed/webp/docs/riff_container), as far
// as its size goes, which a page gives with each image so that nothing moves as the images load.
export class WebpFile {
  // Its size, in the image's own pixels.
  readonly width: number;
  readonly height: number;

  // The file's first chunk, whose type is in bytes 12 to 15, has the size, each type in a place of its
  // own: a lossless image, one with more to it, such as transparency, and a lossy one.
  constructor(file: Buffer) {
    const type = file.toString('latin1', 8, 16);
    if (type === 'WEBPVP8L') {
      const sizes = file.readUInt32LE(21);
      this.width = (sizes & 0x3fff) + 1;
      this.height = ((sizes >> 14) & 0x3fff) + 1;
    } else if (type === 'WEBPVP8X') {
      this.width = file.readUIntLE(24, 3) + 1;
      this.height = file.readUIntLE(27, 3) + 1;
    } else if (type === 'WEBPVP8 ') {
      this.width = file.readUInt16LE(26) & 0x3fff;
      this.height = file.readUInt16LE(28) & 0x3fff;
    } else {
      throw new Error('Not a WebP file.');
    }
  }
}
