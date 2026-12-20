import { Screenshots } from './screenshots.ts';

// Whether a page has stopped changing, from screenshots taken of it one after another
// (see App.screenshot): once FRAMES in a row look the same, as Screenshots compares them.
export class Stillness {
  private static readonly FRAMES = 3;

  private last: Buffer | undefined;
  // How many screenshots in a row, up to the last, have looked the same.
  private alike = 0;

  // Takes in the next screenshot.
  see(screenshot: Buffer) {
    this.alike = this.last && Screenshots.same(this.last, screenshot) ? this.alike + 1 : 1;
    this.last = screenshot;
  }

  // Whether the last FRAMES screenshots have looked the same.
  isStill() {
    return this.alike >= Stillness.FRAMES;
  }
}
