import { Pieces } from '../pieces.ts';
import type { Image } from '../png/png.ts';

// A diff image, which shows where a screenshot differs from its reference screenshot,
// made a pixel at a time, for results/ when the two differ: the reference one, faded,
// with each pixel that differs in red. It counts the pixels that differ as they're added,
// for the check to say how many.
export class DiffImage {
  private readonly width: number;
  private readonly height: number;
  private readonly pixels: Buffer;
  // Where each pixel added goes: the next 4 bytes of pixels.
  private readonly places: Pieces;
  private differing = 0;

  // An image as wide and as high as the screenshots, in pixels.
  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.pixels = Buffer.alloc(width * height * 4);
    this.places = new Pieces(this.pixels, 4);
  }

  // Adds a pixel that differs, in red.
  addDiffering() {
    this.differing += 1;
    this.places.next().set([255, 0, 0, 255]);
  }

  // Adds a pixel that's the same in both, the reference one's (pixel), faded.
  addSame(pixel: Buffer) {
    const brightness = 0.3 * pixel[0] + 0.59 * pixel[1] + 0.11 * pixel[2];
    const faded = Math.round(255 - (255 - brightness) * 0.2);
    this.places.next().set([faded, faded, faded, 255]);
  }

  // How many of the pixels added differ.
  differingPixels() {
    return this.differing;
  }

  image(): Image {
    return { width: this.width, height: this.height, pixels: this.pixels };
  }
}
