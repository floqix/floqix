import { Png } from './png/png.ts';

// An image, drawn here so it's the same everywhere: a band of colour, 48 by 32 pixels.
export class RampImage {
  private static readonly WIDTH = 48;
  private static readonly HEIGHT = 32;

  // The band as a PNG, from green on its left to blue on its right when ramp is up, or
  // the other way round.
  static png(ramp: 'up' | 'down') {
    // Each row is the same: a pixel for each column, its colour how far across it is.
    const row = Buffer.concat(
      Array.from({ length: RampImage.WIDTH }, (_, x) => {
        const across = ramp === 'up' ? x / RampImage.WIDTH : 1 - x / RampImage.WIDTH;
        return Buffer.from([40, 200 - Math.round(across * 120), 90 + Math.round(across * 120), 255]);
      }),
    );
    const pixels = Buffer.concat(Array.from({ length: RampImage.HEIGHT }, () => row));
    return Png.encode({ width: RampImage.WIDTH, height: RampImage.HEIGHT, pixels });
  }
}
