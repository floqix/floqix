import fs from 'node:fs';
import path from 'node:path';
import { Png, type Image } from './png.ts';

// Checks a screenshot against the one kept in screenshots/ for this operating system, as
// each system draws text, and the app's title bar, in its own way. When there's none to
// compare with, or the two differ, it puts the new one in results/, with a picture of
// where they differ, and the check fails. If the app looks as it should in the new one,
// it goes into screenshots/ in place of the old (see e2e/CLAUDE.md).
export class Screenshots {
  private static readonly KEPT = path.join(import.meta.dirname, '..', 'screenshots');
  private static readonly RESULTS = path.join(import.meta.dirname, '..', 'results');
  // How far each of a pixel's channels may be from the kept screenshot's, out of 255,
  // with the pixel still counted as the same, for the slight differences in how the
  // edges of text and shapes are smoothed from one computer to another.
  private static readonly TOLERANCE = 8;
  // How many pixels may be further off than that, with the screenshot still counted as
  // the same: Chromium smooths a few pixels on the rim of a round or shadowed shape a
  // little differently from one run to the next, such as the send button's, by up to 17.
  // Anything the app draws differently, even a letter, changes many more.
  private static readonly STRAY = 16;

  // Throws unless each of screenshots, PNGs by name, looks like the one kept under its
  // name for this system, saying how each that doesn't differs. A test that takes more
  // than one checks them all at once, at its end, so one run of it puts every new one in
  // results/, as GitHub's runs are the only way to the macOS and Linux ones.
  static check(screenshots: Record<string, Buffer>) {
    const problems = Object.entries(screenshots)
      .map(([name, screenshot]) => Screenshots.problem(name, screenshot))
      .filter((problem) => problem !== undefined);
    if (problems.length > 0) throw new Error(problems.join('\n'));
  }

  // Whether two screenshots, PNGs, look the same, as check compares them: every pixel
  // within TOLERANCE, but for STRAY. A page can redraw the edge of a shape a shade
  // lighter or darker from one frame to the next, such as while a timer near it counts,
  // or the corner of a button, by more.
  static same(one: Buffer, other: Buffer) {
    const first = Png.decode(one);
    const second = Png.decode(other);
    if (first.width !== second.width || first.height !== second.height) return false;
    return Screenshots.compare(first, second).differing <= Screenshots.STRAY;
  }

  // Keeps screenshot, a PNG of what the page showed when the test named test gave up
  // waiting, in results/, as GitHub keeps that folder from a failed run, and says where.
  static keepFailed(test: string, screenshot: Buffer) {
    const file = `${test.replace(/[^\w-]+/g, '-').slice(0, 80)}-${process.platform}-failed.png`;
    Screenshots.save(file, screenshot);
    return `results/${file}`;
  }

  // What's wrong with screenshot, a PNG, against the one kept as name for this system, or
  // undefined when nothing is. When anything is, it goes in results/.
  private static problem(name: string, screenshot: Buffer) {
    const file = `${name}-${process.platform}.png`;
    const diffFile = `${name}-${process.platform}-diff.png`;
    // A failed run's results don't outlast the next run.
    for (const old of [file, diffFile]) fs.rmSync(path.join(Screenshots.RESULTS, old), { force: true });
    const kept = path.join(Screenshots.KEPT, file);
    if (!fs.existsSync(kept)) {
      Screenshots.save(file, screenshot);
      return `There's no screenshots/${file} to compare with. The new screenshot is in results/${file}.`;
    }
    const expected = Png.decode(fs.readFileSync(kept));
    const actual = Png.decode(screenshot);
    if (expected.width !== actual.width || expected.height !== actual.height) {
      Screenshots.save(file, screenshot);
      return `The new screenshot, in results/${file}, is ${actual.width} by ${actual.height}, but screenshots/${file} is ${expected.width} by ${expected.height}.`;
    }
    const { differing, diff } = Screenshots.compare(expected, actual);
    if (differing <= Screenshots.STRAY) return undefined;
    Screenshots.save(file, screenshot);
    Screenshots.save(diffFile, Png.encode(diff));
    return `The app doesn't look as it does in screenshots/${file}: ${differing} pixels differ. The new screenshot is in results/${file}, and results/${diffFile} shows the pixels that differ in red.`;
  }

  // How many of the pixels differ, and a picture of expected, faded, with those pixels
  // in red.
  private static compare(expected: Image, actual: Image) {
    const pixels = Buffer.alloc(expected.pixels.length);
    let differing = 0;
    for (let at = 0; at < pixels.length; at += 4) {
      let differs = false;
      for (let channel = at; channel < at + 4; channel++) {
        if (Math.abs(expected.pixels[channel] - actual.pixels[channel]) > Screenshots.TOLERANCE) differs = true;
      }
      if (differs) {
        differing++;
        pixels.set([255, 0, 0, 255], at);
      } else {
        const brightness = 0.3 * expected.pixels[at] + 0.59 * expected.pixels[at + 1] + 0.11 * expected.pixels[at + 2];
        const faded = Math.round(255 - (255 - brightness) * 0.2);
        pixels.set([faded, faded, faded, 255], at);
      }
    }
    return { differing, diff: { width: expected.width, height: expected.height, pixels } };
  }

  private static save(file: string, png: Buffer) {
    fs.mkdirSync(Screenshots.RESULTS, { recursive: true });
    fs.writeFileSync(path.join(Screenshots.RESULTS, file), png);
  }
}
