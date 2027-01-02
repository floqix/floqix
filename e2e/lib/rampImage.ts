import { Png } from './png/png.ts';

// An image, drawn here so it's the same everywhere: a band of colour, 48 by 32 pixels unless a
// test asks for another size.
export class RampImage {
  private static readonly WIDTH = 48;
  private static readonly HEIGHT = 32;

  // The band as a PNG, from green on its left to blue on its right.
  static up() {
    return RampImage.png(true);
  }

  // The band as a PNG, from blue on its left to green on its right.
  static down() {
    return RampImage.png(false);
  }

  // The band as a PNG, width by height pixels, from green on its left to blue on its right, such
  // as an image larger than the window.
  static sized(width: number, height: number) {
    return RampImage.png(true, width, height);
  }

  // The band as a PNG, from green to blue when it rises, or the other way round.
  private static png(rises: boolean, width = RampImage.WIDTH, height = RampImage.HEIGHT) {
    // Each row is the same: a pixel for each column, its colour how far across it is.
    const row = Buffer.concat(
      Array.from({ length: width }, (_, x) => {
        const across = rises ? x / width : 1 - x / width;
        return Buffer.from([40, 200 - Math.round(across * 120), 90 + Math.round(across * 120), 255]);
      }),
    );
    const pixels = Buffer.concat(Array.from({ length: height }, () => row));
    return Png.encode({ width, height, pixels });
  }
}
