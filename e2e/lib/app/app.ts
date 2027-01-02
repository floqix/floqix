import { AppCoverage } from './appCoverage.ts';
import type { AppFolders } from '../app-folders/appFolders.ts';
import { AppProcess } from './app-process/appProcess.ts';
import type { DevTools } from '../dev-tools/devTools.ts';
import { FilePicker } from './filePicker.ts';
import type { AppOptions } from '../interfaces/AppOptions.ts';
import type { Crop } from '../interfaces/Crop.ts';
import type { PageBox } from '../interfaces/PageBox.ts';
import type { Modifiers } from './interfaces/Modifiers.ts';
import type { PictureFrame } from './interfaces/PictureFrame.ts';
import type { Screenshot } from '../interfaces/Screenshot.ts';
import { Keyboard } from './keyboard.ts';
import type { MouseButton } from './mouse-buttons/mouseButton.ts';
import { Mouse } from './mouse.ts';
import type { Target } from './interfaces/Target.ts';
import { PageElements } from './pageElements.ts';
import { PageLayout } from './page-layout/pageLayout.ts';
import { PageScreenshots } from './pageScreenshots.ts';
import { Screenshots } from '../screenshots/screenshots.ts';
import { Wait, type Check } from '../wait.ts';

// The app, as a test uses it: started in folders of its own (see AppFolders) and hidden,
// so it never shows a window, here or on GitHub's runners (see AppProcess), with its
// page drawing offscreen at 800 by 600, which the test sees in screenshots and uses as a
// user would, with the mouse and the keyboard, over Chromium's DevTools protocol. Each of
// its waits times out after a minute, saying what it waited for, and leaves what the page
// showed then in results/.
export class App {
  // When the app's clock says it is as it starts, in every run, in UTC (see mocks.cts).
  static readonly NOW = Date.parse('2026-12-01T09:41:00Z');

  // The narrowest the app's window gets (minWidth in app/ui/main.ts).
  static readonly NARROWEST = 640;

  // The size the page draws at, unless a test resizes it, and where the mouse rests when
  // it's out of the way (see moveMouseAway): the window's top edge, over the chat and short
  // of the title bar's buttons, even in the narrowest window, where nothing shows a tooltip
  // or lights up.
  private static readonly SIZE = { width: 800, height: 600 };
  private static readonly REST = { x: 400, y: 1 };
  // What counts as a long wait of the page's, in ms, and how many times sooner it's over once a
  // test has shortened them (see shortenLongWaits).
  private static readonly LONG_WAIT_MS = 60_000;
  private static readonly SHORTENED = 100;
  // How many times slower the page's animations run once a test has slowed them (see
  // slowAnimations).
  private static readonly SLOWED = 100;

  // Whether React has mounted the page: its root element has its container's key. A page
  // that's reloading is marked first (see reload), so it's never taken for the new one.
  private static readonly MOUNTED = `!window.e2eReloading && Object.keys(document.getElementById('root') ?? {}).some((key) => key.startsWith('__reactContainer$'))`;

  private readonly process: AppProcess;
  private readonly page: DevTools;
  private readonly elements: PageElements;
  private readonly mouse: Mouse;
  private readonly keyboard: Keyboard;
  private readonly screenshots: PageScreenshots;
  private readonly layout: PageLayout;
  // The test the app is started for, by name, for what a failed one leaves in results/.
  private readonly test: string;
  // The size the page draws at now.
  private size = App.SIZE;

  private constructor(process: AppProcess, page: DevTools, test: string) {
    this.process = process;
    this.page = page;
    this.test = test;
    this.elements = new PageElements(page);
    this.mouse = new Mouse(page);
    this.keyboard = new Keyboard(page);
    this.screenshots = new PageScreenshots(page, this.elements);
    this.layout = new PageLayout(page);
  }

  // Starts the app in folders, as on its first start unless the test has put sessions
  // there, as options say (see AppOptions), and resolves once its page is ready.
  static async start(folders: AppFolders, options: AppOptions = {}) {
    const process = await AppProcess.start(folders, options, App.NOW);
    try {
      const app = new App(process, await process.connectToPage(), folders.test);
      if (options.shown) await app.keepFocus();
      await app.waitUntilReady();
      return app;
    } catch (error) {
      throw await process.failedToStart(error);
    }
  }

  // ---- Seeing the page ------------------------------------------------------------------

  // A screenshot of the page once it has stopped changing (see PageScreenshots), with the
  // mouse moved out of the way first, unless pointing says it's pointing at what the
  // screenshot is of, such as a tooltip, and what's wrong with the page's layout. What mask
  // points at is painted over, in every screenshot taken while waiting too, such as a figure
  // that changes from one run to the next, as is every time the app measured and marks so.
  // withoutScrollbars leaves the scrollbars out, where how long one is depends on what
  // differs from one machine to the next, such as a path below what shows. crops says what
  // the test cuts from it for the components' screenshots/ folders (see Crop), which it
  // measures here, as the page shows it.
  //
  // The page is then drawn in the narrowest window too, as high as this one, for the same of
  // it there, so every screen a test reaches is checked at that width, and then as it was.
  async screenshot({ mask = [], pointing = false, withoutScrollbars = false, crops: askedCrops = [] }: { mask?: Target[]; pointing?: boolean; withoutScrollbars?: boolean; crops?: Crop[] } = {}): Promise<Screenshot> {
    if (!pointing) await this.moveMouseAway();
    const png = await this.waitFor('the page to stop changing', 500, this.screenshots.stillScreenshot(mask, withoutScrollbars));
    const problems = await this.layout.problems();
    const measure = Screenshots.cutsCrops();
    const crops = await Promise.all(askedCrops.map(async ({ component, name, of }) => ({ component, name, ...(measure ? { box: await this.boxAround(of) } : {}) })));
    const { width, height } = this.size;
    if (width === App.NARROWEST) return { png, problems, crops };
    await this.resize(App.NARROWEST, height);
    const narrowest = {
      png: await this.waitFor('the page to stop changing in the narrowest window', 100, this.screenshots.stillScreenshot(mask, withoutScrollbars)),
      problems: await this.layout.problems(),
    };
    await this.resize(width, height);
    return { png, problems, narrowest, crops };
  }

  // A picture of the page for the documentation, rather than for a test to check (see "The
  // pictures" in app/doc/CLAUDE.md): what frame says of it, or all of it, once it has stopped
  // changing, as a WebP, with a ring around what the frame points out. The mouse is moved out of
  // the way first, unless pointing says it's pointing at what the picture is of, such as a button
  // that shows only then. What timers points at goes on changing, so the picture doesn't wait for
  // it, but shows it. Scrollbars are left out, as each system draws its own.
  async picture({ of, ring, ringGap, padding = 0, width = Infinity, height = Infinity }: PictureFrame = {}, { pointing = false, timers = [] }: { pointing?: boolean; timers?: Target[] } = {}) {
    if (!pointing) await this.moveMouseAway();
    await this.waitFor('the page to stop changing', 500, this.screenshots.stillScreenshot(timers, true));
    if (of) {
      // Only now, as what's in view would move as the page changes. The first comes last, to be in
      // view even where there's no room for all of them.
      for (const target of of.toReversed()) await this.elements.reveal(target, Math.max(padding, 0));
      await this.waitFor('the page to stop scrolling', 500, this.screenshots.stillScreenshot(timers, true));
    }
    const shown = of ? await this.boxAround(of) : { left: 0, top: 0, ...this.size };
    // Never past the page's edges, as Chromium would take another part of the page, and in whole
    // pixels, as part of one along an edge would show a line of what's behind.
    const left = Math.ceil(Math.max(shown.left - padding, 0));
    const top = Math.ceil(Math.max(shown.top - padding, 0));
    const right = Math.floor(Math.min(shown.left + shown.width + padding, left + width, this.size.width));
    const bottom = Math.floor(Math.min(shown.top + shown.height + padding, top + height, this.size.height));
    return this.screenshots.picture({ left, top, width: right - left, height: bottom - top }, ring && (await this.boxAround(ring)), ringGap);
  }

  // The smallest box that holds all that targets point at, as the page shows it now.
  // Fails when one of them doesn't show, as a crop of it would show something else, or a ring
  // be around nothing.
  private async boxAround(targets: Target[]): Promise<PageBox> {
    const found = await Promise.all(
      targets.map(async (target) => {
        const element = await this.elements.locate(target);
        if (!element) throw new Error(`${PageElements.describe(target)} doesn't show, so there's no saying where it is.`);
        return element;
      }),
    );
    const left = Math.min(...found.map((each) => each.left));
    const top = Math.min(...found.map((each) => each.top));
    const right = Math.max(...found.map((each) => each.left + each.width));
    const bottom = Math.max(...found.map((each) => each.top + each.height));
    return { left, top, width: right - left, height: bottom - top };
  }

  // Waits until target shows on the page, for up to limit ms, or as long as any wait, and says
  // where it is. Each time retry shows in the meantime, it clicks that, such as the button that
  // tries again what the app gave up on, as it may on a busy machine.
  async find(target: Target, { limit, retry }: { limit?: number; retry?: Target } = {}) {
    const look = async () => {
      const found = await this.elements.locate(target);
      if (!found && retry && (await this.elements.locate(retry))) await this.click(retry);
      return found;
    };
    return this.waitFor(`${PageElements.describe(target)} to show`, 100, look, limit);
  }

  // Waits until nothing target points at shows on the page, for up to limit ms, or as long as
  // any wait.
  async waitUntilGone(target: Target, { limit }: { limit?: number } = {}) {
    await this.waitFor(`${PageElements.describe(target)} to go`, 100, async () => (await this.elements.locate(target)) === undefined, limit);
  }

  // Waits until count of what target points at show on the page.
  async waitForCount(target: Target, count: number) {
    await this.waitFor(`${count} of ${PageElements.describe(target)} to show`, 100, async () => (await this.elements.count(target)) === count);
  }

  // The text of each of what target points at that shows now, as it shows, with each run
  // of spaces and line breaks as one space, in the page's order.
  async texts(target: Target) {
    return (await this.elements.locateAll(target)).map((found) => found.text.replace(/\s+/g, ' ').trim());
  }

  // Waits until what target points at has the focus, such as a new chat's text box, which
  // takes it as the chat opens.
  async waitForFocus(target: Target) {
    await this.waitFor(`${PageElements.describe(target)} to have the focus`, 100, async () => (await this.elements.locate(target))?.focused);
  }

  // Waits until what target points at shows and has stopped moving, such as the text box
  // sliding down after a chat's first message.
  async waitUntilStill(target: Target) {
    await this.waitFor(`${PageElements.describe(target)} to stop moving`, 500, this.elements.stopped(target));
  }

  // Waits until expression, run in the page, comes to something, and resolves with it.
  // what says what that is, for when it never does.
  async until(what: string, expression: string) {
    return this.waitFor(what, 100, () => this.page.evaluate(expression));
  }

  // ---- Using it ---------------------------------------------------------------------------

  // Clicks what target points at, in its middle, once a hand could (see
  // PageElements.inReach): with button, the left one unless it says another, once, or
  // twice for count 2.
  async click(target: Target, options: { button?: MouseButton; count?: number; modifiers?: Modifiers } = {}) {
    const { x, y } = await this.reach(target);
    await this.mouse.click(x, y, options);
  }

  // Clicks at x and y in the page's frame, such as the one that shows a preview's page. The
  // frame is sandboxed, so its page runs in a process of its own, where the page's own mouse
  // doesn't reach while the app is hidden, so the frame's does it.
  async clickInFrame(x: number, y: number) {
    const frame = await this.process.connectToFrame();
    await new Mouse(frame).click(x, y);
    frame.close();
  }

  // Points the mouse at what target points at, as to see its tooltip or the buttons it
  // shows on hover.
  async hover(target: Target) {
    const { x, y } = await this.reach(target);
    await this.mouse.move(x, y);
  }

  // Drags what target points at by x and y, in pixels, as a hand does.
  async drag(target: Target, by: { x: number; y: number }) {
    await this.mouse.drag(await this.reach(target), by);
  }

  // Drags what target points at as drag does, without letting go of it, for a screenshot of
  // it on its way, which is taken pointing at it.
  async startDrag(target: Target, by: { x: number; y: number }) {
    await this.mouse.startDrag(await this.reach(target), by);
  }

  // Drags what target points at as drag does, and presses key, by its name, before it lets
  // go.
  async dragAndPress(target: Target, by: { x: number; y: number }, key: string) {
    await this.mouse.drag(await this.reach(target), by, () => this.press(key));
  }

  // Moves the mouse out of the way, to a place on the window's top edge where nothing
  // lights up, as before a screenshot.
  private async moveMouseAway() {
    await this.mouse.move(App.REST.x, App.REST.y);
  }

  // Has the page draw at width by height, as when the window is that size, rather than
  // 800 by 600, as to have room for a panel to grow, and waits until it has. What measures
  // its room, such as the Tasks page's columns, does so only as the page draws, which can
  // take a busy machine a while, and until then what the test points at next isn't yet
  // where it will be.
  async resize(width: number, height: number) {
    await this.drawAt(width, height);
    await this.until(`the page to draw at ${width} by ${height}`, `innerWidth === ${width} && innerHeight === ${height} && ${PageElements.FRAME_DRAWN}`);
  }

  // Types text into what has the focus, as one input, as a keyboard's input method does.
  async type(text: string) {
    await this.keyboard.type(text);
  }

  // Presses a key, by its name, such as Enter, or a letter, with the modifiers held.
  async press(name: string, modifiers: Modifiers = {}) {
    await this.keyboard.press(name, modifiers);
  }

  // Holds a key down, by its name, for long enough that the keyboard repeats it.
  async hold(name: string) {
    await this.keyboard.hold(name);
  }

  // Sends text to Claude from the chat's text box, as typing it there and pressing Enter
  // does. The box holds the text before Enter goes, or the test fails there, saying so,
  // rather than later, at what comes of a message that never went.
  async send(text: string) {
    await this.click({ name: 'Prompt' });
    await this.type(text);
    await this.waitFor(`the text box to hold "${text}"`, 100, async () => (await this.elements.locate({ name: 'Prompt' }))?.value?.includes(text));
    await this.press('Enter');
  }

  // Drops files, each by its path, on what target points at, as when they're dragged
  // there from the system's file manager.
  async dropFiles(target: Target, files: string[]) {
    const { x, y } = await this.reach(target);
    await this.mouse.dropFiles(x, y, files);
  }

  // Pastes an image into what target points at, once it has clicked it, as when a
  // screenshot on the clipboard is pasted there: name, its file's name, and png, the
  // image.
  async pasteImage(target: Target, name: string, png: Buffer) {
    await this.click(target);
    await this.keyboard.pasteImage(name, png);
  }

  // Does open, which opens the page's file picker, such as a click on Files, and picks
  // files there, each by its path (see FilePicker).
  async chooseFiles(files: string[], open: () => Promise<void>) {
    await FilePicker.pick(this.page, files, open);
  }

  // Tells the page that its window has the focus again, as when you come back to it from another
  // program, such as your editor. The page has to be told, as it never loses the focus (see
  // keepFocus).
  async comeBack() {
    await this.page.evaluate("window.dispatchEvent(new Event('focus'))");
  }

  // Has each wait of a minute or more that the page starts from now on be over a hundred times
  // sooner, for what the app says only after minutes, such as that a host still doesn't answer.
  async shortenLongWaits() {
    await this.page.evaluate(`(() => {
      const wait = window.setTimeout;
      window.setTimeout = (done, ms, ...args) => wait(done, ms >= ${App.LONG_WAIT_MS} ? ms / ${App.SHORTENED} : ms, ...args);
    })()`);
  }

  // Has the page's clock stand still from now on, so that what counts up each second, such as how
  // long Claude has worked, says the same for as long as the test takes, on a slow machine too. Only
  // advanceClock moves it on then. The page's timers run as before, and so does the main process's
  // clock, by which the mock claude prints a turn.
  async pauseClock() {
    await this.page.evaluate('(() => { const now = Date.now(); Date.now = () => now; })()');
  }

  // Moves the page's clock on by ms, as if that long had passed.
  async advanceClock(ms: number) {
    await this.page.evaluate(`(() => { const now = Date.now; Date.now = () => now() + ${ms}; })()`);
  }

  // Has the page's animations run a hundred times slower from now on, for what a user can do
  // only while one runs, such as clicking a menu's button again while the menu fades out,
  // which takes 100 ms: a click of the test's can come before that's over or after it.
  async slowAnimations() {
    await this.page.send('Animation.setPlaybackRate', { playbackRate: 1 / App.SLOWED });
  }

  // Reloads the page, as the crash panel's Reload does, and waits until React has
  // mounted the new one.
  async reload() {
    await this.page.evaluate('window.e2eReloading = true');
    // The page goes as it reloads, so the call may never be answered.
    this.page.send('Runtime.evaluate', { expression: 'location.reload()' }).catch(() => {});
    await this.until('React to mount the page again', App.MOUNTED);
  }

  // Waits until the app has printed something that pattern finds, such as what a hidden
  // app logs in place of a link it would open, and resolves with that line.
  async waitForPrinted(pattern: RegExp) {
    return this.waitFor(`the app to print ${pattern}`, 100, async () => this.process.lineMatching(pattern));
  }

  // ---- Closing it -------------------------------------------------------------------------

  // Closes the app's window from the page, as its close button does, and resolves with
  // the app's exit code once it has quit, as it does when its window closes.
  close() {
    return this.quitBy(() => this.page.send('Runtime.evaluate', { expression: 'appWindow.close()' }));
  }

  // Does quit, which closes the app's window, such as a click on its close button, and
  // resolves with the app's exit code once it has quit. The page's coverage is saved
  // first, when the tests collect it, as the page goes with the window.
  async quitBy(quit: () => Promise<unknown>) {
    this.process.checkRunning('before its window closed');
    await AppCoverage.savePage(this.page, this.process);
    return this.process.exitAfter(quit);
  }

  // Closes the app if it's still running, as close does, so its coverage is kept, or
  // ends it when that fails.
  async dispose() {
    if (this.process.isRunning()) await this.close().catch(() => {});
    this.page.close();
    await this.process.end();
  }

  // ---- How it's done ----------------------------------------------------------------------

  // Waits until the page is ready for a test: drawing at 800 by 600, at one pixel to each
  // of the page's, with React mounted, and its text drawn in its own fonts once they've
  // loaded.
  private async waitUntilReady() {
    await this.drawAt(App.SIZE.width, App.SIZE.height);
    // For the page's events, such as its file picker opening (see FilePicker).
    await this.page.send('Page.enable');
    await this.until('React to mount the page', App.MOUNTED);
    await this.page.evaluate('document.fonts.ready.then(() => true)');
  }

  // Has the page take its window to have the focus, whichever window has it. The apps of the
  // tests that run side by side show their windows on one display, so each one that opens or
  // closes there moves the focus, and a page closes the menu it has open once its window loses
  // it. A hidden app's page never loses it, as its window isn't on the display.
  private async keepFocus() {
    await this.page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  }

  // Has the page draw at width by height from its next frame on.
  private async drawAt(width: number, height: number) {
    this.size = { width, height };
    await this.page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  }

  // Waits until what target points at shows where a hand could click it (see
  // PageElements.inReach), and says where it is.
  private reach(target: Target) {
    return this.waitFor(`${PageElements.describe(target)} to show, in reach`, 100, this.elements.inReach(target));
  }

  // Waits as Wait.until does, checking every interval ms, for up to limit ms, or as long as
  // any wait, and when it fails, does so as failure says.
  private async waitFor<T>(what: string, interval: number, check: Check<T>, limit?: number) {
    try {
      return await Wait.until(what, check, { interval, app: this.process, limit });
    } catch (error) {
      throw await this.failure(error);
    }
  }

  // The error a wait that failed with error fails the test with: error's message, where
  // what the page showed then is kept (see Screenshots.keepFailed), and the end of what
  // the app printed.
  private async failure(error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    // The page may have gone with the app.
    const kept = await this.screenshots.now().then(
      (screenshot) => `\nWhat the page showed then is in ${Screenshots.keepFailed(this.test, screenshot)}.`,
      () => '',
    );
    return new Error(`${message}${kept}\nThe end of what the app printed:\n${this.process.output().slice(-4000)}`);
  }
}
