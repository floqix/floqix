import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import type { AppFolders } from './appFolders.ts';
import { DevTools } from './devTools.ts';
import type { AppOptions } from './interfaces/AppOptions.ts';
import type { Locator } from './interfaces/Locator.ts';
import { Png } from './png.ts';
import { Stillness } from './stillness.ts';

// What a test points at on the page, as a user finds it: its text, or the name it has for
// a screen reader (its aria-label, title or placeholder), the whole of it, or a pattern it
// has in it, or a Locator, for when that isn't enough. Of the elements on the page that
// have it, it's the innermost: a button's label rather than the button, which a click
// still reaches.
export type Target = string | RegExp | Locator;

// A Target as the page reads it, which takes no RegExp (see PAGE_FIND).
type PageQuery = {
  name?: { text: string } | { source: string; flags: string };
  selector?: string;
  within?: PageQuery;
  nth?: number;
};

// What the page says of the element a query found: the middle of it, its box, its text as
// it shows, and what's over its middle, when that isn't it, such as a popup's backdrop.
type Found = { x: number; y: number; left: number; top: number; width: number; height: number; text: string; covered: string | null };

// A key as the DevTools protocol presses it (Input.dispatchKeyEvent): its key and code, as
// the page's key events have them, Windows' number for it, and the text it types, if any.
type Key = { key: string; code: string; keyCode: number; text?: string };

// The keys held with another (see press).
type Modifiers = { alt?: boolean; ctrl?: boolean; meta?: boolean; shift?: boolean };

// The app, run from ui/ on what `npm run build` put in ui/dist/, as `npm start` runs it,
// in folders of its own (see AppFolders). It runs hidden (see main.ts), so it never
// shows a window, here or on GitHub's machines: its page draws offscreen at 800 by 600,
// and the tests reach it over Chromium's DevTools protocol, and use it there as a user
// would, with the mouse and the keyboard.
export class App {
  // When the app's clock says it is as it starts, in every run, in UTC (see standIns.cts).
  static readonly NOW = Date.parse('2026-12-01T09:41:00Z');

  private static readonly UI = path.join(import.meta.dirname, '..', '..', 'ui');
  // The folder V8 writes each process's coverage to, when the tests collect it (see
  // coverage.ts). The app writes its own there too, its page's included (see
  // pageCoverage.cts).
  private static readonly COVERAGE = process.env.NODE_V8_COVERAGE;
  private static readonly PAGE_COVERAGE = path.join(import.meta.dirname, 'pageCoverage.cts');
  private static readonly STAND_INS = path.join(import.meta.dirname, 'standIns.cts');

  // The size the page draws at, and where the mouse rests when it's out of the way (see
  // moveMouseAway): the window's top edge, over the middle of the chat, where nothing
  // shows a tooltip or lights up.
  private static readonly WIDTH = 800;
  private static readonly HEIGHT = 600;
  private static readonly REST = { x: 560, y: 1 };

  // The colour a screenshot's masked boxes are painted (see screenshot): a magenta the
  // app never draws, so a mask can't be taken for the app.
  private static readonly MASK = [255, 0, 255, 255];

  // Stills what moves on the page, before a screenshot (see screenshot): each animation
  // that ends is taken to its end, and each that goes round for ever is stopped.
  private static readonly STILL = `document.getAnimations().forEach((animation) => {
    try {
      if (animation.effect?.getTiming().iterations === Infinity) animation.cancel();
      else animation.finish();
    } catch {
      // One that can't end, such as one held at a playback rate of 0, stays as it is.
    }
  })`;

  // The keys the tests press by name, as Chromium's own US layout has them.
  private static readonly KEYS: Record<string, Key> = {
    Enter: { key: 'Enter', code: 'Enter', keyCode: 13, text: '\r' },
    Escape: { key: 'Escape', code: 'Escape', keyCode: 27 },
    Tab: { key: 'Tab', code: 'Tab', keyCode: 9 },
    Backspace: { key: 'Backspace', code: 'Backspace', keyCode: 8 },
    Delete: { key: 'Delete', code: 'Delete', keyCode: 46 },
    ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
    ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
    ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
    ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
    Home: { key: 'Home', code: 'Home', keyCode: 36 },
    End: { key: 'End', code: 'End', keyCode: 35 },
  };

  // Finds what a query points at on the page (see Target), and says where it is (Found),
  // or null when nothing that shows has it; or, for count, how many things it points at.
  // Brought into view first when scroll asks and it's out of view. It runs in the page, so
  // it's sent as its source, and uses nothing from outside itself.
  private static readonly PAGE_FIND = (query: PageQuery, scroll: boolean, count: boolean): Found | number | null => {
    // Whether element shows: it has a size, and nothing hides it or makes it see-through.
    const shows = (element: Element) => {
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return false;
      for (let node: Element | null = element; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      }
      return true;
    };
    // The names element goes by: its text as it shows, and its aria-label, title,
    // placeholder and alt.
    const namesOf = (element: Element) => {
      const text = element instanceof HTMLElement ? element.innerText : (element.textContent ?? '');
      const names = [text.replace(/\s+/g, ' ').trim()];
      for (const attribute of ['aria-label', 'title', 'placeholder', 'alt']) {
        const value = element.getAttribute(attribute)?.trim();
        if (value) names.push(value);
      }
      return names;
    };
    const named = (element: Element, name: PageQuery['name']) => {
      if (!name) return true;
      const names = namesOf(element);
      if (!('source' in name)) return names.includes(name.text);
      const pattern = new RegExp(name.source, name.flags);
      return names.some((each) => pattern.test(each));
    };
    // The elements under root that query points at, in the page's order, the innermost
    // of those that hold one another.
    const all = (each: PageQuery, root: ParentNode): Element[] => {
      const roots = each.within ? pick(all(each.within, root), each.within.nth) : [root];
      const found = roots.flatMap((inside) => [...inside.querySelectorAll(each.selector ?? '*')].filter((element) => named(element, each.name) && shows(element)));
      return found.filter((element) => !found.some((other) => other !== element && element.contains(other)));
    };
    const pick = (elements: Element[], nth = 0) => {
      const element = elements.at(nth);
      return element ? [element] : [];
    };
    if (count) return all(query, document).length;
    const [element] = pick(all(query, document), query.nth);
    if (!element) return null;
    let box = element.getBoundingClientRect();
    if (scroll && (box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth)) {
      element.scrollIntoView({ block: 'center', inline: 'nearest' });
      box = element.getBoundingClientRect();
    }
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const hit = document.elementFromPoint(x, y);
    const covered =
      hit && hit !== element && !element.contains(hit) && !hit.contains(element)
        ? `${hit.tagName.toLowerCase()} "${namesOf(hit).find(Boolean)?.slice(0, 60) ?? ''}"`
        : null;
    const text = element instanceof HTMLElement ? element.innerText : (element.textContent ?? '');
    return { x, y, left: box.left, top: box.top, width: box.width, height: box.height, text, covered };
  };

  // Where a failed test leaves what the page showed when it gave up (see waitFor).
  private static readonly RESULTS = path.join(import.meta.dirname, '..', 'results');

  // The longest Electron's download takes, for the tests that wait on it (see electron).
  private static readonly DOWNLOAD_MS = 5 * 60_000;

  private readonly process: ChildProcess;
  private readonly page: DevTools;
  // What the app has printed, for when something fails.
  private readonly printed: string[];
  // The test the app is started for, by name.
  private readonly test: string;
  // The mouse buttons held down, as the protocol counts them (see mouse).
  private buttons = 0;

  private constructor(process: ChildProcess, page: DevTools, printed: string[], test: string) {
    this.process = process;
    this.page = page;
    this.printed = printed;
    this.test = test;
  }

  // Starts the app in folders, with its data folder and its home folder there, in its
  // folder start, as on its first start unless the test has put sessions there, and the
  // options given.
  static async start(folders: AppFolders, options: AppOptions = {}) {
    if (!fs.existsSync(path.join(App.UI, 'dist', 'index.html'))) {
      throw new Error("The app isn't built: run npm run build in ui/ first.");
    }
    const electron = await App.electron();
    // Port 0 lets Chromium pick a free port, which it prints as it starts. --disable-gpu
    // has Chromium draw on the processor, as it does on GitHub's machines, which have no
    // graphics card, as a graphics card smooths the edges of icons a little differently.
    const args = [App.UI, '--hidden', `--user-data-dir=${folders.data}`, '--remote-debugging-port=0', '--enable-logging', '--disable-gpu'];
    if (options.claude === true) args.push('--mock-claude');
    else if (options.claude) {
      const script = { turns: options.claude, outputs: options.outputs ?? {} };
      args.push(`--mock-claude=${folders.write(['claude-turns.json'], JSON.stringify(script))}`);
    }
    args.push(...(options.args ?? []));
    const child = spawn(electron, args, {
      cwd: folders.start,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: App.environment(folders, options),
    });
    const printed: string[] = [];
    child.stdout.on('data', (chunk: Buffer) => printed.push(chunk.toString()));
    child.stderr.on('data', (chunk: Buffer) => printed.push(chunk.toString()));
    try {
      const address = await App.waitFor(child, "the app's DevTools port", async () => {
        return /DevTools listening on ws:\/\/([^/\s]+)\//.exec(printed.join(''))?.[1];
      });
      const target = await App.waitFor(child, "the app's page", async () => {
        const response = await fetch(`http://${address}/json/list`);
        // As Chromium says the list is.
        const targets = (await response.json()) as { type: string; webSocketDebuggerUrl: string }[];
        return targets.find((each) => each.type === 'page');
      });
      const app = new App(child, await DevTools.connect(target.webSocketDebuggerUrl), printed, folders.test);
      await app.page.send('Emulation.setDeviceMetricsOverride', { width: App.WIDTH, height: App.HEIGHT, deviceScaleFactor: 1, mobile: false });
      await app.page.send('Page.enable');
      // React has mounted once the root element has its container's key, and the text is
      // drawn in its own fonts once they've loaded.
      await app.until('React to mount the page', `Object.keys(document.getElementById('root') ?? {}).some((key) => key.startsWith('__reactContainer$'))`);
      await app.page.evaluate('document.fonts.ready.then(() => true)');
      return app;
    } catch (error) {
      await App.end(child);
      throw new Error(`${error instanceof Error ? error.message : error}\nThe app printed:\n${printed.join('')}`);
    }
  }

  // ---- Seeing the page ------------------------------------------------------------------

  // A PNG of the page once it has stopped changing, at 800 by 600 and one pixel to each of
  // the page's, whatever the screen's scaling, with the mouse moved out of the way first
  // (see moveMouseAway), unless pointing says it's pointing at what the screenshot is of,
  // such as a tooltip. What mask points at is painted over, in magenta, in every
  // screenshot taken while waiting too, such as a figure that changes from one run to the
  // next. As Playwright's screenshots do, it leaves out the caret, which blinks once the
  // page has the focus, and stills what moves: an animation that ends, such as a popup
  // opening, is taken at its end, and one that goes round for as long as something works,
  // such as a spinner, is stopped, so its element shows as it stands, as under reduced
  // motion.
  async screenshot({ mask = [], pointing = false }: { mask?: Target[]; pointing?: boolean } = {}) {
    if (!pointing) await this.moveMouseAway();
    await this.page.evaluate(`document.getElementById('e2e-caret') !== null || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'e2e-caret', textContent: '* { caret-color: transparent !important; }' })) !== null`);
    // The page may still be moving, such as a panel sliding in, so this takes a screenshot
    // every half second until it has stopped changing (see Stillness).
    const stillness = new Stillness();
    return this.waitFor('the page to stop changing', 500, async () => {
      await this.page.evaluate(App.STILL);
      // As the protocol says Page.captureScreenshot answers.
      const { data } = (await this.page.send('Page.captureScreenshot', { format: 'png' })) as { data: string };
      const screenshot = await this.masked(Buffer.from(data, 'base64'), mask);
      stillness.see(screenshot);
      return stillness.isStill() && screenshot;
    });
  }

  // Waits until target shows on the page, and says where it is.
  async find(target: Target) {
    return this.waitFor(`${App.describe(target)} to show`, 100, () => this.locate(target, false));
  }

  // Waits until nothing target points at shows on the page.
  async waitUntilGone(target: Target) {
    await this.waitFor(`${App.describe(target)} to go`, 100, async () => (await this.locate(target, false)) === null);
  }

  // Whether target shows on the page now.
  async shows(target: Target) {
    return (await this.locate(target, false)) !== null;
  }

  // How many of what target points at show on the page now, its nth aside.
  async count(target: Target) {
    const source = `(${App.PAGE_FIND.toString()})(${JSON.stringify(App.query(target))}, false, true)`;
    // As PAGE_FIND answers when it's counting.
    return (await this.page.evaluate(source)) as number;
  }

  // Waits until count of what target points at show on the page.
  async waitForCount(target: Target, count: number) {
    await this.waitFor(`${count} of ${App.describe(target)} to show`, 100, async () => (await this.count(target)) === count);
  }

  // The text of what target points at, as it shows, once it shows, with each run of
  // spaces and line breaks as one space.
  async text(target: Target) {
    return (await this.find(target)).text.replace(/\s+/g, ' ').trim();
  }

  // Waits until expression, run in the page, comes to something, and resolves with it.
  // what says what that is, for when it never does.
  async until(what: string, expression: string) {
    return this.waitFor(what, 100, () => this.page.evaluate(expression));
  }

  // Runs expression in the page, and resolves with its value.
  evaluate(expression: string) {
    return this.page.evaluate(expression);
  }

  // ---- Using it ---------------------------------------------------------------------------

  // Clicks what target points at, in its middle, once it shows, has stopped moving and
  // nothing covers it: with the right button, for button 'right', and twice, for count 2.
  async click(target: Target, { button = 'left', count = 1, modifiers = {} }: { button?: 'left' | 'right'; count?: 1 | 2; modifiers?: Modifiers } = {}) {
    const { x, y } = await this.reach(target);
    await this.mouse('mouseMoved', x, y);
    // A double click is a click, then a second, which the mouse counts as one.
    for (const clickCount of count === 2 ? [1, 2] : [1]) {
      await this.mouse('mousePressed', x, y, { button, clickCount, modifiers });
      await this.mouse('mouseReleased', x, y, { button, clickCount, modifiers });
    }
  }

  // Points the mouse at what target points at, as to see its tooltip or the buttons it
  // shows on hover.
  async hover(target: Target) {
    const { x, y } = await this.reach(target);
    await this.mouse('mouseMoved', x, y);
  }

  // Has the page draw at width by height, as when the window is that size, rather than
  // 800 by 600, as to have room for a panel to grow.
  async resize(width: number, height: number) {
    await this.page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  }

  // Moves the mouse out of the way, to a place on the window's top edge where nothing
  // lights up, as before a screenshot.
  async moveMouseAway() {
    await this.mouse('mouseMoved', App.REST.x, App.REST.y);
  }

  // Drags what target points at by x and y, in pixels, in steps, as a hand does, holding
  // the mouse button down until the end.
  async drag(target: Target, { x: byX, y: byY }: { x: number; y: number }) {
    const { x, y } = await this.reach(target);
    await this.mouse('mouseMoved', x, y);
    await this.mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
    // Ten moves, a tenth of the way each, a frame apart. Each says the button held, as a
    // mouse's do, or Chromium takes the drag for over and lets go of the element that
    // holds the pointer (pointer capture).
    const tenths = Array.from({ length: 10 }, (_, index) => (index + 1) / 10);
    for (const part of tenths) {
      await this.mouse('mouseMoved', x + byX * part, y + byY * part, { button: 'left' });
      await sleep(16);
    }
    await this.mouse('mouseReleased', x + byX, y + byY, { button: 'left', clickCount: 1 });
  }

  // Turns the mouse wheel over what target points at, by y pixels, down when it's above 0.
  async scroll(target: Target, y: number) {
    const { x: atX, y: atY } = await this.reach(target);
    await this.page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: atX, y: atY, deltaX: 0, deltaY: y });
  }

  // Types text into what has the focus, as one input, as a keyboard's input method does.
  async type(text: string) {
    await this.page.send('Input.insertText', { text });
  }

  // Reloads the page, as the crash panel's Reload does, and waits until React has
  // mounted the new one: the old one is marked first, so it's never taken for the new.
  async reload() {
    await this.page.evaluate('window.e2eReloading = true');
    // The page goes as it reloads, so the call may never be answered.
    this.page.send('Runtime.evaluate', { expression: 'location.reload()' }).catch(() => {});
    await this.until('React to mount the page again', `!window.e2eReloading && Object.keys(document.getElementById('root') ?? {}).some((key) => key.startsWith('__reactContainer$'))`);
  }

  // Sends text to Claude from the chat's text box, as typing it there and pressing Enter
  // does.
  async send(text: string) {
    await this.click('Prompt');
    await this.type(text);
    await this.press('Enter');
  }

  // Presses a key, by its name in KEYS or a letter, with the modifiers held.
  async press(name: string, modifiers: Modifiers = {}) {
    const key = App.KEYS[name] ?? App.letter(name);
    const held = (modifiers.alt ? 1 : 0) | (modifiers.ctrl ? 2 : 0) | (modifiers.meta ? 4 : 0) | (modifiers.shift ? 8 : 0);
    // A letter types nothing with Ctrl, Alt or Cmd held, as it's then a shortcut.
    const text = (modifiers.ctrl || modifiers.alt || modifiers.meta) && key.text !== '\r' ? undefined : key.text;
    const pressed = { key: key.key, code: key.code, windowsVirtualKeyCode: key.keyCode, modifiers: held };
    await this.page.send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...pressed, ...(text && { text, unmodifiedText: text }) });
    await this.page.send('Input.dispatchKeyEvent', { type: 'keyUp', ...pressed });
  }

  // Drops files, each by its path, on what target points at, as when they're dragged
  // there from the system's file manager.
  async dropFiles(target: Target, files: string[]) {
    const { x, y } = await this.reach(target);
    const data = { items: [], files, dragOperationsMask: 1 };
    for (const type of ['dragEnter', 'dragOver', 'drop']) await this.page.send('Input.dispatchDragEvent', { type, x, y, data });
  }

  // Pastes a picture into what target points at, once it has clicked it, as when a
  // screenshot on the clipboard is pasted there: name, its file's name, and png, the
  // picture. What has the focus gets it as the paste event a paste would send, made in the
  // page, as the DevTools protocol can't put a picture on the clipboard without putting
  // it on this computer's.
  async pastePicture(target: Target, name: string, png: Buffer) {
    await this.click(target);
    await this.page.evaluate(`(() => {
      const bytes = Uint8Array.from(atob(${JSON.stringify(png.toString('base64'))}), (character) => character.charCodeAt(0));
      const data = new DataTransfer();
      data.items.add(new File([bytes], ${JSON.stringify(name)}, { type: 'image/png' }));
      return document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    })()`);
  }

  // Does open, which opens the page's file picker, such as a click on Files, and picks
  // files there, each by its path, rather than let the system's file picker come up on
  // the screen.
  async chooseFiles(files: string[], open: () => Promise<void>) {
    await this.page.send('Page.setInterceptFileChooserDialog', { enabled: true });
    try {
      const opened = new Promise<{ backendNodeId: number }>((resolve) => {
        // As the protocol says Page.fileChooserOpened comes.
        const stop = this.page.on('Page.fileChooserOpened', (params) => {
          stop();
          resolve(params as { backendNodeId: number });
        });
      });
      await open();
      const { backendNodeId } = await Promise.race([
        opened,
        sleep(30_000, undefined, { ref: false }).then(() => {
          throw new Error("The page's file picker didn't open within 30 seconds.");
        }),
      ]);
      await this.page.send('DOM.setFileInputFiles', { files, backendNodeId });
    } finally {
      await this.page.send('Page.setInterceptFileChooserDialog', { enabled: false });
    }
  }

  // ---- Closing it -------------------------------------------------------------------------

  // Closes the app's window from the page, as its close button does, and resolves with
  // the app's exit code once it has quit, as it does when its window closes.
  close() {
    return this.quitBy(async () => {
      await this.page.send('Runtime.evaluate', { expression: 'appWindow.close()' });
    });
  }

  // Does quit, which closes the app's window, such as a click on its close button, and
  // resolves with the app's exit code once it has quit. The page's coverage is saved
  // first, when the tests collect it, as the page goes with the window.
  async quitBy(quit: () => Promise<unknown>) {
    if (!App.running(this.process)) throw new Error(`The app quit before its window closed, with code ${this.process.exitCode ?? this.process.signalCode}.`);
    if (App.COVERAGE) await this.savePageCoverage(App.COVERAGE);
    const exited = new Promise<number | null>((resolve) => this.process.once('exit', resolve));
    // The page goes with the window, so its last call may never be answered.
    quit().catch(() => {});
    return Promise.race([
      exited,
      // ref: false, as in waitFor.
      sleep(30_000, undefined, { ref: false }).then(() => {
        throw new Error("The app didn't quit within 30 seconds of its window closing.");
      }),
    ]);
  }

  // Closes the app if it's still running, as close does, so its coverage is kept, or
  // ends it when that fails.
  async dispose() {
    if (App.running(this.process)) await this.close().catch(() => {});
    this.page.close();
    await App.end(this.process);
  }

  // What the app has printed so far.
  output() {
    return this.printed.join('');
  }

  // Waits until the app has printed something that pattern finds, such as what a hidden
  // app logs in place of a link it would open, and resolves with that line.
  async waitForPrinted(pattern: RegExp) {
    return this.waitFor(`the app to print ${pattern}`, 100, async () => this.output().split(/\r?\n/).find((line) => pattern.test(line)));
  }

  // ---- How it's done ----------------------------------------------------------------------

  // The path to Electron's executable for this system, which the electron package names,
  // downloading Electron first if npm didn't. The tests' files run side by side, each in
  // a process of its own, so the first to ask downloads it while the others wait for it,
  // rather than each unpacking it over the others' as they start it. They take turns by a
  // folder in the system's temporary folder, which only one can make at a time, and which
  // is taken for left behind once it's older than DOWNLOAD_MS.
  private static async electron() {
    const lock = path.join(os.tmpdir(), 'floqix-e2e-electron-download');
    const deadline = Date.now() + 2 * App.DOWNLOAD_MS;
    while (Date.now() < deadline) {
      try {
        fs.mkdirSync(lock);
      } catch {
        const age = Date.now() - (fs.statSync(lock, { throwIfNoEntry: false })?.mtimeMs ?? Date.now());
        if (age > App.DOWNLOAD_MS) fs.rmSync(lock, { recursive: true, force: true });
        await sleep(250);
        continue;
      }
      try {
        // As the electron package's main module is: the executable's path.
        return createRequire(path.join(App.UI, 'package.json'))('electron') as string;
      } finally {
        fs.rmSync(lock, { recursive: true, force: true });
      }
    }
    throw new Error("Gave up waiting for another test's download of Electron.");
  }

  // The environment the app runs in: this one, with the home folder that of folders, claude
  // out of reach, and the stand-ins for what differs from one computer and one run to the
  // next in its main process (see standIns.cts). The app runs claude when it finds it, in
  // ~/.local/bin or on PATH (see ui/src/components/claude-input/claudeCommand.main.ts), to
  // show the model claude works with in the text box. GitHub's machines don't have claude,
  // so here the app gets an empty home folder, HOME on macOS and Linux and USERPROFILE on
  // Windows, and a PATH without the folders that hold claude, to look as it does there.
  private static environment(folders: AppFolders, options: AppOptions) {
    // On Windows the variable is usually spelled Path, and setting PATH too would make two.
    const pathName = Object.keys(process.env).find((name) => name.toUpperCase() === 'PATH') ?? 'PATH';
    const onPath = (process.env[pathName] ?? '').split(path.delimiter);
    const withoutClaude = onPath.filter((folder) => !['claude', 'claude.exe', 'claude.cmd'].some((file) => fs.existsSync(path.join(folder, file))));
    // NODE_OPTIONS takes a path with spaces in double quotes, with each backslash doubled,
    // as JSON.stringify writes it. With coverage on, pageCoverage.cts goes in too, to
    // collect the page's coverage.
    const required = [App.STAND_INS, ...(App.COVERAGE ? [App.PAGE_COVERAGE] : [])].map((file) => `--require ${JSON.stringify(file)}`);
    return {
      ...process.env,
      HOME: folders.home,
      USERPROFILE: folders.home,
      // The temporary folder, as each system names it, where the app copies the files
      // attached to a message (see ui/src/components/claude-input/attachments.main.ts).
      TMPDIR: folders.temp,
      TMP: folders.temp,
      TEMP: folders.temp,
      [pathName]: withoutClaude.join(path.delimiter),
      // Set, it would run Electron as plain Node, as some tools set it for their own children.
      ELECTRON_RUN_AS_NODE: undefined,
      NODE_OPTIONS: [process.env.NODE_OPTIONS ?? '', ...required].join(' ').trim(),
      E2E_NOW: String(App.NOW),
      E2E_LATEST_RELEASE: options.release ? JSON.stringify(options.release) : undefined,
    };
  }

  // A letter's key, such as b for Ctrl+Shift+B, with its text when it types one.
  private static letter(name: string): Key {
    if (!/^[a-z]$/i.test(name)) throw new Error(`There's no key named ${name}.`);
    const upper = name.toUpperCase();
    return { key: name, code: `Key${upper}`, keyCode: upper.charCodeAt(0), text: name };
  }

  // target as the page reads it (see PageQuery).
  private static query(target: Target): PageQuery {
    if (typeof target === 'string' || target instanceof RegExp) return { name: App.queryName(target) };
    return {
      ...(target.name !== undefined && { name: App.queryName(target.name) }),
      ...(target.selector !== undefined && { selector: target.selector }),
      ...(target.within !== undefined && { within: App.query(target.within) }),
      ...(target.nth !== undefined && { nth: target.nth }),
    };
  }

  private static queryName(name: string | RegExp) {
    return name instanceof RegExp ? { source: name.source, flags: name.flags } : { text: name };
  }

  // target in words, for a message that it never showed.
  private static describe(target: Target): string {
    if (typeof target === 'string') return `"${target}"`;
    if (target instanceof RegExp) return String(target);
    const parts = [target.selector ?? 'what', target.name !== undefined ? `named ${App.describe(target.name)}` : ''];
    if (target.nth !== undefined) parts.push(`(number ${target.nth})`);
    if (target.within !== undefined) parts.push(`in ${App.describe(target.within)}`);
    return parts.filter(Boolean).join(' ');
  }

  // What target points at now (see PAGE_FIND), or null when nothing shows that it does.
  private async locate(target: Target, scroll: boolean) {
    const source = `(${App.PAGE_FIND.toString()})(${JSON.stringify(App.query(target))}, ${scroll}, false)`;
    // As PAGE_FIND answers when it isn't counting.
    return (await this.page.evaluate(source)) as Found | null;
  }

  // Waits until what target points at shows, in view, has held still for a moment, and
  // nothing covers its middle, as a hand waits to click it, and says where it is.
  private async reach(target: Target) {
    let before: Found | null = null;
    let covered: string | null = null;
    return this.waitFor(`${App.describe(target)} to show, in reach`, 100, async () => {
      const found = await this.locate(target, true);
      const still = found !== null && before !== null && found.x === before.x && found.y === before.y && found.width === before.width;
      before = found;
      covered = found?.covered ?? null;
      if (covered) throw new Error(`It's covered by ${covered}.`);
      return still && found;
    });
  }

  // Sends a mouse event of the type given at x and y, for the button given and its click
  // count, with the modifiers held, and the buttons held down after it (see buttons).
  private async mouse(type: string, x: number, y: number, { button, clickCount, modifiers = {} }: { button?: 'left' | 'right'; clickCount?: number; modifiers?: Modifiers } = {}) {
    const bit = button === 'right' ? 2 : 1;
    if (type === 'mousePressed') this.buttons |= bit;
    if (type === 'mouseReleased') this.buttons &= ~bit;
    const held = (modifiers.alt ? 1 : 0) | (modifiers.ctrl ? 2 : 0) | (modifiers.meta ? 4 : 0) | (modifiers.shift ? 8 : 0);
    await this.page.send('Input.dispatchMouseEvent', {
      type,
      x,
      y,
      modifiers: held,
      buttons: this.buttons,
      ...(button && { button }),
      ...(clickCount && { clickCount }),
    });
  }

  // screenshot, a PNG, with the boxes of everything each of mask points at painted over
  // (see MASK), or as it is when mask points at nothing.
  private async masked(screenshot: Buffer, mask: Target[]) {
    const all = async (target: Target) => {
      const count = await this.count(target);
      const query: Locator = typeof target === 'string' || target instanceof RegExp ? { name: target } : target;
      return Promise.all(Array.from({ length: count }, (_, nth) => this.locate({ ...query, nth }, false)));
    };
    const boxes = (await Promise.all(mask.map(all))).flat().filter((found) => found !== null);
    if (boxes.length === 0) return screenshot;
    const image = Png.decode(screenshot);
    for (const box of boxes) Png.fill(image, box, App.MASK);
    return Png.encode(image);
  }

  // Has the page's coverage so far saved in folder, beside what V8 writes for the main
  // process as the app quits (see pageCoverage.cts).
  private async savePageCoverage(folder: string) {
    const file = path.join(folder, `page-${this.process.pid}.json`);
    await this.page.evaluate(`savePageCoverage(${JSON.stringify(file)})`);
    await this.waitFor("the page's coverage to be saved", 100, async () => fs.existsSync(file));
  }

  // Calls check every interval ms until it returns something, and resolves with that, as
  // App.waitFor does for this app. When it gives up, what the page shows then goes in
  // results/, named for the test, as GitHub keeps that folder from a failed run.
  private async waitFor<T>(what: string, interval: number, check: () => Promise<T | undefined | false | null>) {
    const started = Date.now();
    try {
      const result = await App.waitFor(this.process, what, check, interval, () => this.output());
      // E2E_TRACE=1 says how long each wait took, to find what makes a test slow.
      if (process.env.E2E_TRACE) console.log(`${Date.now() - started} ms waiting for ${what}`);
      return result;
    } catch (error) {
      const file = `${this.test.replace(/[^\w-]+/g, '-').slice(0, 80)}-${process.platform}-failed.png`;
      try {
        // As the protocol says Page.captureScreenshot answers.
        const { data } = (await this.page.send('Page.captureScreenshot', { format: 'png' })) as { data: string };
        fs.mkdirSync(App.RESULTS, { recursive: true });
        fs.writeFileSync(path.join(App.RESULTS, file), Buffer.from(data, 'base64'));
      } catch {
        // The page has gone with the app.
        throw error;
      }
      throw new Error(`${error instanceof Error ? error.message : error}\nWhat the page showed then is in results/${file}.`);
    }
  }

  // Calls check every interval ms, half a second unless given, until it returns
  // something, and resolves with that. It fails after a minute, saying it was waiting for
  // what, even if a check never returns, and at once if the app, app, quits. An error that
  // check throws counts as nothing yet, such as a refused connection while the app starts,
  // and is said with the failure, with the end of what the app printed (output), when
  // given.
  private static async waitFor<T>(app: ChildProcess, what: string, check: () => Promise<T | undefined | false | null>, interval = 500, output?: () => string): Promise<T> {
    const deadline = Date.now() + 60_000;
    let lastError: unknown;
    const printed = () => (output ? `\nThe end of what the app printed:\n${output().slice(-4000)}` : '');
    while (Date.now() < deadline) {
      if (!App.running(app)) throw new Error(`The app quit, with code ${app.exitCode ?? app.signalCode}, while waiting for ${what}.${printed()}`);
      try {
        // ref: false, so a timer left running once check has answered doesn't keep the
        // tests from ending.
        const result = await Promise.race([check(), sleep(deadline - Date.now(), undefined, { ref: false })]);
        if (result) return result;
      } catch (error) {
        lastError = error;
      }
      await sleep(interval);
    }
    const reason = lastError instanceof Error ? ` The last error: ${lastError.message}` : '';
    throw new Error(`Gave up waiting for ${what} after a minute.${reason}${printed()}`);
  }

  private static running(app: ChildProcess) {
    return app.exitCode === null && app.signalCode === null;
  }

  // Ends app if it's still running.
  private static async end(app: ChildProcess) {
    if (!App.running(app)) return;
    const exited = new Promise((resolve) => app.once('exit', resolve));
    app.kill();
    await exited;
  }
}
