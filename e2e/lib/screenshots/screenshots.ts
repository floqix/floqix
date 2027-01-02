import fs from 'node:fs';
import path from 'node:path';
import { ComponentCrops } from './componentCrops.ts';
import { DiffImage } from './diffImage.ts';
import type { Screenshot } from '../interfaces/Screenshot.ts';
import { Pieces } from '../pieces.ts';
import { Png, type Image } from '../png/png.ts';
import type { ScreenshotsByName } from '../interfaces/ScreenshotsByName.ts';

// Compares a screenshot with its reference screenshot, in screenshots/, for this
// operating system, as each system draws text, and the app's title bar, in its own way.
// When there's none to compare with, or the two differ, it puts the new one in results/,
// with a diff image that shows where they differ, and the check fails. If the app looks
// as it should in the new one, it goes into screenshots/ in place of the old (see
// e2e/CLAUDE.md). The check fails too when something was wrong with the page's layout as
// the screenshot was taken, or in the narrowest window, which leaves what it looked like
// there in results/ as well, and when a crop the test asks for, for a component's
// screenshots/ folder, is missing or out of date (see ComponentCrops).
export class Screenshots {
  private static readonly REFERENCES = path.join(import.meta.dirname, '..', '..', 'screenshots');
  private static readonly RESULTS = path.join(import.meta.dirname, '..', '..', 'results');
  // How far each of a pixel's channels may be from the reference screenshot's, out of
  // 255, with the pixel still counted as the same, for the slight differences in how the
  // edges of text and shapes are antialiased from one machine to another.
  private static readonly TOLERANCE = 8;
  // How many pixels may be further off than that, with the screenshot still counted as
  // the same: Chromium antialiases a few pixels on the edge of a round or shadowed shape
  // a little differently from one run to the next, such as the send button's, by up to
  // 17. Anything the app draws differently, even a letter, changes many more.
  private static readonly STRAY = 16;

  // Throws unless each of screenshots, by name, looks like the reference screenshot with
  // its name for this system, and nothing was wrong with the page's layout, there or in the
  // narrowest window, saying what is. A test that takes more than one checks them all at
  // once, at its end, so one run of it puts every new one in results/, as GitHub's runs are
  // the only way to the macOS and Linux ones.
  static check(screenshots: ScreenshotsByName) {
    const problems = Object.entries(screenshots)
      .flatMap(([name, screenshot]) => [
        Screenshots.difference(name, screenshot.png),
        Screenshots.layoutProblems(name, screenshot),
        screenshot.narrowest && Screenshots.layoutProblems(`${name}-narrowest`, screenshot.narrowest),
        ...Screenshots.cropProblems(name, screenshot),
      ])
      .filter((problem) => problem !== undefined);
    if (problems.length > 0) throw new Error(problems.join('\n'));
  }

  // Whether two screenshots, PNGs, look the same, as check compares them: every pixel
  // within TOLERANCE, but for STRAY. A page can redraw the edge of a shape a shade
  // lighter or darker from one frame to the next, such as while a timer near it counts,
  // or the corner of a button, by more. A page that has stopped changing mostly gives the
  // same file, byte for byte, which is quick to tell, where comparing its pixels takes a
  // good part of a second.
  static same(one: Buffer, other: Buffer) {
    if (one.equals(other)) return true;
    const first = Png.decode(one);
    const second = Png.decode(other);
    if (first.width !== second.width || first.height !== second.height) return false;
    return Screenshots.compare(first, second).differingPixels() <= Screenshots.STRAY;
  }

  // Keeps screenshot, a PNG of what the page showed when the test named test timed out
  // waiting, in results/, as the workflow uploads that folder from a failed run, and says
  // where.
  static keepFailed(test: string, screenshot: Buffer) {
    const file = `${test.replace(/[^\w-]+/g, '-').slice(0, 80)}-${process.platform}-failed.png`;
    Screenshots.save(file, screenshot);
    return `results/${file}`;
  }

  // Whether it cuts the crops that tests ask for on this system (see ComponentCrops), so whether
  // the app measures where they are.
  static cutsCrops() {
    return ComponentCrops.cutHere();
  }

  // How screenshot, a PNG, differs from the reference screenshot name for this system, or
  // undefined when it doesn't. When it does, it goes in results/.
  private static difference(name: string, screenshot: Buffer) {
    const file = `${name}-${process.platform}.png`;
    const diffFile = `${name}-${process.platform}-diff.png`;
    // A failed run's results don't outlast the next run.
    for (const old of [file, diffFile, `${name}-narrowest-${process.platform}.png`]) fs.rmSync(path.join(Screenshots.RESULTS, old), { force: true });
    const reference = path.join(Screenshots.REFERENCES, file);
    if (!fs.existsSync(reference)) {
      Screenshots.save(file, screenshot);
      return `There's no screenshots/${file} to compare with. The new screenshot is in results/${file}.`;
    }
    const expected = Png.decode(fs.readFileSync(reference));
    const actual = Png.decode(screenshot);
    if (expected.width !== actual.width || expected.height !== actual.height) {
      Screenshots.save(file, screenshot);
      return `The new screenshot, in results/${file}, is ${actual.width} by ${actual.height}, but screenshots/${file} is ${expected.width} by ${expected.height}.`;
    }
    const diff = Screenshots.compare(expected, actual);
    if (diff.differingPixels() <= Screenshots.STRAY) return undefined;
    Screenshots.save(file, screenshot);
    Screenshots.save(diffFile, Png.encode(diff.image()));
    return `The app doesn't look as it does in screenshots/${file}: ${diff.differingPixels()} pixels differ. The new screenshot is in results/${file}, and results/${diffFile} shows the pixels that differ in red.`;
  }

  // What's wrong with the crops cut from the reference screenshot name for the components'
  // screenshots/ folders (see ComponentCrops), which are cut only once the new screenshot
  // matches it, as one that doesn't fails the check already.
  private static cropProblems(name: string, { png, crops = [] }: Screenshot) {
    const reference = path.join(Screenshots.REFERENCES, `${name}-${process.platform}.png`);
    if (crops.length === 0 || !fs.existsSync(reference)) return [];
    const file = fs.readFileSync(reference);
    if (!Screenshots.same(file, png)) return [];
    return ComponentCrops.problems(`screenshots/${name}-${process.platform}.png`, file, crops);
  }

  // What was wrong with the page's layout as screenshot, named name, was taken, or
  // undefined when nothing was. When anything was, the screenshot goes in results/.
  private static layoutProblems(name: string, { png, problems }: Screenshot) {
    if (problems.length === 0) return undefined;
    const file = `${name}-${process.platform}.png`;
    Screenshots.save(file, png);
    return `The page isn't laid out right in a window ${Png.decode(png).width}px wide, as results/${file} shows:\n${problems.map((problem) => `- ${problem}`).join('\n')}`;
  }

  // The diff image: expected, faded, with the pixels where actual differs from it in red,
  // which says how many of them there are.
  private static compare(expected: Image, actual: Image) {
    const diff = new DiffImage(expected.width, expected.height);
    const expectedPixels = new Pieces(expected.pixels, 4);
    const actualPixels = new Pieces(actual.pixels, 4);
    while (expectedPixels.hasNext()) {
      const pixel = expectedPixels.next();
      const other = actualPixels.next();
      if (pixel.some((value, channel) => Math.abs(value - other[channel]) > Screenshots.TOLERANCE)) diff.addDiffering();
      else diff.addSame(pixel);
    }
    return diff;
  }

  private static save(file: string, png: Buffer) {
    fs.mkdirSync(Screenshots.RESULTS, { recursive: true });
    fs.writeFileSync(path.join(Screenshots.RESULTS, file), png);
  }
}
