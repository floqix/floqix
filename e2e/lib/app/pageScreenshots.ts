import type { DevTools } from '../dev-tools/devTools.ts';
import type { Target } from './interfaces/Target.ts';
import type { PageBox } from '../interfaces/PageBox.ts';
import type { PageElements } from './pageElements.ts';
import { Png } from '../png/png.ts';
import { Screenshots } from '../screenshots/screenshots.ts';
import { Stillness } from './stillness.ts';

// Screenshots of the app's page, PNGs at one pixel to each of the page's, whatever the
// screen's scaling: as it shows now, or for a test to check, once it has stopped changing,
// with what changes from one run to the next painted over. As Playwright's screenshots
// do, those leave out the caret, which blinks once the page has the focus, and still what
// moves: an animation that ends, such as a dialog opening, is taken at its end, and an
// infinite one, such as a spinner, is stopped, so its element shows as it stands, as
// under reduced motion.
export class PageScreenshots {
  // The colour of what's painted over: a magenta the app never draws, so it can't be
  // taken for the app.
  private static readonly MASK = [255, 0, 255, 255];
  // A picture for the documentation: a WebP of this quality, out of 100, at this many pixels to
  // each of the page's, so its text is sharp on a high-density screen.
  private static readonly PICTURE_QUALITY = 90;
  private static readonly PICTURE_SCALE = 2;
  // The ring around what a picture points out, and how far from it that is, unless the picture says
  // otherwise: the documentation's accent, and a paler band around it, so it isn't taken for a line
  // of the app's own.
  private static readonly RING = 'position: fixed; z-index: 2147483647; pointer-events: none; border-radius: 11px; box-shadow: 0 0 0 2.5px #37489b, 0 0 0 5px rgb(55 72 155 / 0.2)';
  private static readonly RING_GAP = 3;
  // How many screenshots in a row must look alike for the page to have stopped changing.
  private static readonly STILL_LOOKS = 3;
  // Hides the caret, once for the page.
  private static readonly HIDE_CARET = `document.getElementById('e2e-caret') !== null || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'e2e-caret', textContent: '* { caret-color: transparent !important; }' })) !== null`;
  // Has the page's scrollbars drawn see-through, in the room they take, so nothing moves,
  // or drawn again.
  private static readonly HIDE_SCROLLBARS = `document.getElementById('e2e-scrollbars') !== null || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'e2e-scrollbars', textContent: '* { scrollbar-color: transparent transparent !important; }' })) !== null`;
  private static readonly SHOW_SCROLLBARS = `document.getElementById('e2e-scrollbars')?.remove() ?? true`;
  // Stills what moves on the page: each animation that ends is taken to its end, and each
  // infinite one is stopped.
  private static readonly STILL = `document.getAnimations().forEach((animation) => {
    try {
      if (animation.effect?.getTiming().iterations === Infinity) animation.cancel();
      else animation.finish();
    } catch {
      // One that can't end, such as one held at a playback rate of 0, stays as it is.
    }
  })`;

  // Finds the pixels at which the times that the app measured show, such as how long a step of
  // setting a host up took, or "Worked for" over a reply, which differ from one run to the
  // next (see MeasuredTime and WorkedFor in the app): all of each one's box, but where
  // something opaque is in front of it, such as a dialog, or it's scrolled out of sight.
  private static readonly MEASURED_TIMES = `(() => {
    // What the pointer goes through, as all that's behind a dialog is, isn't found otherwise.
    const pointedAt = document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '* { pointer-events: auto !important; }' }));
    const isOpaque = (element) => !/rgba|\\//.test(getComputedStyle(element).backgroundColor);
    const shows = (time, x, y) => {
      const stack = document.elementsFromPoint(x, y);
      const depth = stack.indexOf(time);
      return depth !== -1 && !stack.slice(0, depth).some(isOpaque);
    };
    const pixels = [...document.querySelectorAll('[data-measured-time]')].flatMap((time) => {
      const box = time.getBoundingClientRect();
      const [right, bottom] = [box.left + Math.max(box.width, time.scrollWidth), box.top + Math.max(box.height, time.scrollHeight)];
      const found = [];
      for (let top = Math.floor(box.top); top < bottom; top += 1) {
        for (let left = Math.floor(box.left); left < right; left += 1) {
          // Within the box, as a pixel at its edge is only partly in it.
          const [x, y] = [Math.max(left + 0.5, box.left), Math.max(top + 0.5, box.top)];
          if (shows(time, Math.min(x, box.right - 0.01), Math.min(y, box.bottom - 0.01))) found.push({ left, top });
        }
      }
      return found;
    });
    pointedAt.remove();
    return pixels;
  })()`;

  // Takes the ring that drawRing drew off the page again, if it did.
  private static readonly REMOVE_RING = `document.getElementById('e2e-ring')?.remove() ?? true`;

  private readonly page: DevTools;
  private readonly elements: PageElements;

  constructor(page: DevTools, elements: PageElements) {
    this.page = page;
    this.elements = elements;
  }

  // Draws a ring on the page, gap from what box holds, in front of everything.
  private static drawRing({ left, top, width, height }: PageBox, gap: number) {
    const style = `${PageScreenshots.RING}; left: ${left - gap}px; top: ${top - gap}px; width: ${width + 2 * gap}px; height: ${height + 2 * gap}px`;
    return `document.body.appendChild(Object.assign(document.createElement('div'), { id: 'e2e-ring', style: '${style}' })) !== null`;
  }

  // The page as it shows now.
  async now() {
    // As the protocol says Page.captureScreenshot answers.
    const { data } = (await this.page.send('Page.captureScreenshot', { format: 'png' })) as { data: string };
    return Buffer.from(data, 'base64');
  }

  // What box holds of the page now, as a picture for the documentation, with a ring around what
  // ring holds, when there's one, ringGap from it.
  async picture({ left, top, width, height }: PageBox, ring?: PageBox, ringGap = PageScreenshots.RING_GAP) {
    if (ring) await this.page.evaluate(PageScreenshots.drawRing(ring, ringGap));
    const clip = { x: left, y: top, width, height, scale: PageScreenshots.PICTURE_SCALE };
    // As the protocol says Page.captureScreenshot answers.
    const { data } = (await this.page.send('Page.captureScreenshot', { format: 'webp', quality: PageScreenshots.PICTURE_QUALITY, clip })) as { data: string };
    await this.page.evaluate(PageScreenshots.REMOVE_RING);
    return Buffer.from(data, 'base64');
  }

  // A check for a wait (see Wait.until), which takes a screenshot of the page each time,
  // with the caret hidden, what moves stilled, the boxes of what mask points at and the
  // times the app measured painted over, and the scrollbars left out, when
  // withoutScrollbars asks, and finds the screenshot once the page has stopped changing:
  // the last few have looked alike, as Screenshots compares them.
  stillScreenshot(mask: Target[], withoutScrollbars: boolean) {
    const stillness = new Stillness(PageScreenshots.STILL_LOOKS, Screenshots.same);
    return async () => {
      const screenshot = await this.stilled(mask, withoutScrollbars);
      stillness.see(screenshot);
      return stillness.isStill() ? screenshot : undefined;
    };
  }

  // The page now, with the caret hidden, what moves stilled, what mask points at and the
  // times the app measured painted over, and the scrollbars left out, when
  // withoutScrollbars asks.
  private async stilled(mask: Target[], withoutScrollbars: boolean) {
    await this.page.evaluate(PageScreenshots.HIDE_CARET);
    await this.page.evaluate(withoutScrollbars ? PageScreenshots.HIDE_SCROLLBARS : PageScreenshots.SHOW_SCROLLBARS);
    await this.page.evaluate(PageScreenshots.STILL);
    return this.masked(await this.now(), mask);
  }

  // screenshot with each thing that mask points at painted over, what it holds that shows
  // past its edges included, such as a path too long for its line, and the times the app
  // measured, or as it is when there's none of either.
  private async masked(screenshot: Buffer, mask: Target[]) {
    const found = (await Promise.all(mask.map((target) => this.elements.locateAll(target)))).flat();
    // As MEASURED_TIMES answers.
    const times = (await this.page.evaluate(PageScreenshots.MEASURED_TIMES)) as { left: number; top: number }[];
    if (found.length === 0 && times.length === 0) return screenshot;
    const image = Png.decode(screenshot);
    for (const each of found) Png.fill(image, { left: each.left, top: each.top, width: each.contentWidth, height: each.contentHeight }, PageScreenshots.MASK);
    for (const pixel of times) Png.fill(image, { ...pixel, width: 1, height: 1 }, PageScreenshots.MASK);
    return Png.encode(image);
  }
}
