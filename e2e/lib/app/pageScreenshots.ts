import type { DevTools } from './dev-tools/devTools.ts';
import type { PageElements, Target } from './pageElements.ts';
import { Png } from '../png/png.ts';
import { Screenshots } from '../screenshots/screenshots.ts';
import { Stillness } from './stillness.ts';
import type { Check } from './wait.ts';

// Screenshots of the app's page, PNGs at one pixel to each of the page's, whatever the
// screen's scaling: as it shows now, or for a test to check, once it has stopped changing,
// with what changes from one run to the next painted over. As Playwright's screenshots
// do, those leave out the caret, which blinks once the page has the focus, and still what
// moves: an animation that ends, such as a dialog opening, is taken at its end, and one
// that goes round for as long as something works, such as a spinner, is stopped, so its
// element shows as it stands, as under reduced motion.
export class PageScreenshots {
  // The colour of what's painted over: a magenta the app never draws, so it can't be
  // taken for the app.
  private static readonly MASK = [255, 0, 255, 255];
  // How many screenshots in a row must look alike for the page to have stopped changing.
  private static readonly STILL_LOOKS = 3;
  // Hides the caret, once for the page.
  private static readonly HIDE_CARET = `document.getElementById('e2e-caret') !== null || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'e2e-caret', textContent: '* { caret-color: transparent !important; }' })) !== null`;
  // Has the page's scrollbars drawn see-through, in the room they take, so nothing moves,
  // or drawn again.
  private static readonly HIDE_SCROLLBARS = `document.getElementById('e2e-scrollbars') !== null || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'e2e-scrollbars', textContent: '* { scrollbar-color: transparent transparent !important; }' })) !== null`;
  private static readonly SHOW_SCROLLBARS = `document.getElementById('e2e-scrollbars')?.remove() ?? true`;
  // Stills what moves on the page: each animation that ends is taken to its end, and each
  // that goes round for ever is stopped.
  private static readonly STILL = `document.getAnimations().forEach((animation) => {
    try {
      if (animation.effect?.getTiming().iterations === Infinity) animation.cancel();
      else animation.finish();
    } catch {
      // One that can't end, such as one held at a playback rate of 0, stays as it is.
    }
  })`;

  private readonly page: DevTools;
  private readonly elements: PageElements;

  constructor(page: DevTools, elements: PageElements) {
    this.page = page;
    this.elements = elements;
  }

  // The page as it shows now.
  async now() {
    // As the protocol says Page.captureScreenshot answers.
    const { data } = (await this.page.send('Page.captureScreenshot', { format: 'png' })) as { data: string };
    return Buffer.from(data, 'base64');
  }

  // A check for a wait (see Wait.until), which takes a screenshot of the page each time,
  // with the caret hidden, what moves stilled and the boxes of what mask points at
  // painted over, and the scrollbars left out, when withoutScrollbars asks, and finds the
  // screenshot once the page has stopped changing: the last few have looked alike, as
  // Screenshots compares them.
  stillScreenshot(mask: Target[], withoutScrollbars: boolean): Check<Buffer> {
    const stillness = new Stillness(PageScreenshots.STILL_LOOKS, Screenshots.same);
    return async () => {
      const screenshot = await this.stilled(mask, withoutScrollbars);
      stillness.see(screenshot);
      return stillness.isStill() && screenshot;
    };
  }

  // The page now, with the caret hidden, what moves stilled, what mask points at painted
  // over, and the scrollbars left out, when withoutScrollbars asks.
  private async stilled(mask: Target[], withoutScrollbars: boolean) {
    await this.page.evaluate(PageScreenshots.HIDE_CARET);
    await this.page.evaluate(withoutScrollbars ? PageScreenshots.HIDE_SCROLLBARS : PageScreenshots.SHOW_SCROLLBARS);
    await this.page.evaluate(PageScreenshots.STILL);
    return this.masked(await this.now(), mask);
  }

  // screenshot with each thing that mask points at painted over, what it holds that shows
  // past its edges included, such as a path too long for its line, or as it is when mask
  // points at nothing.
  private async masked(screenshot: Buffer, mask: Target[]) {
    const found = (await Promise.all(mask.map((target) => this.elements.locateAll(target)))).flat();
    if (found.length === 0) return screenshot;
    const image = Png.decode(screenshot);
    for (const each of found) Png.fill(image, { left: each.left, top: each.top, width: each.contentWidth, height: each.contentHeight }, PageScreenshots.MASK);
    return Png.encode(image);
  }
}
