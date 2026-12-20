import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { DevTools } from './devTools.ts';

// The app, run from ui/ on what `npm run build` put in ui/dist/, as `npm start` runs it,
// and as on its first start, with an empty data folder of its own. It runs hidden (see
// main.ts), so it never shows a window, here or on GitHub's machines: its page draws
// offscreen at 800 by 600, and the tests reach it over Chromium's DevTools protocol.
export class App {
  private static readonly UI = path.join(import.meta.dirname, '..', '..', 'ui');
  // The folder V8 writes each process's coverage to, when the tests collect it (see
  // coverage.ts). The app writes its own there too, its page's included (see
  // pageCoverage.cts).
  private static readonly COVERAGE = process.env.NODE_V8_COVERAGE;
  private static readonly PAGE_COVERAGE = path.join(import.meta.dirname, 'pageCoverage.cts');

  private readonly process: ChildProcess;
  private readonly dataFolder: string;
  private readonly page: DevTools;
  // What the app has printed, for when something fails.
  private readonly printed: string[];

  private constructor(process: ChildProcess, dataFolder: string, page: DevTools, printed: string[]) {
    this.process = process;
    this.dataFolder = dataFolder;
    this.page = page;
    this.printed = printed;
  }

  static async start() {
    if (!fs.existsSync(path.join(App.UI, 'dist', 'index.html'))) {
      throw new Error("The app isn't built: run npm run build in ui/ first.");
    }
    // The electron package names Electron's executable for this system, and downloads
    // it first if npm didn't.
    const electron: string = createRequire(path.join(App.UI, 'package.json'))('electron');
    const dataFolder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-e2e-'));
    // Port 0 lets Chromium pick a free port, which it prints as it starts. --disable-gpu
    // has Chromium draw on the processor, as it does on GitHub's machines, which have no
    // graphics card, as a graphics card smooths the edges of icons a little differently.
    const args = [App.UI, '--hidden', `--user-data-dir=${dataFolder}`, '--remote-debugging-port=0', '--enable-logging', '--disable-gpu'];
    const child = spawn(electron, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: App.environment(dataFolder),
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
        return targets.find((target) => target.type === 'page');
      });
      return new App(child, dataFolder, await DevTools.connect(target.webSocketDebuggerUrl), printed);
    } catch (error) {
      await App.end(child, dataFolder);
      throw new Error(`${error instanceof Error ? error.message : error}\nThe app printed:\n${printed.join('')}`);
    }
  }

  // A PNG of the page once it has drawn and stopped changing, at 800 by 600 and one
  // pixel to each of the page's, whatever the screen's scaling.
  async screenshot() {
    // React has mounted once the root element has its container's key, and the text is
    // drawn in its own fonts once they've loaded.
    await App.waitFor(this.process, 'React to mount the page', () =>
      this.page.evaluate(`Object.keys(document.getElementById('root') ?? {}).some((key) => key.startsWith('__reactContainer$'))`),
    );
    await this.page.evaluate('document.fonts.ready.then(() => true)');
    await this.page.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 600, deviceScaleFactor: 1, mobile: false });
    // The page may still be moving, such as a panel sliding in, so this takes a screenshot
    // every half second until three in a row are the same: a second without a change.
    let last: Buffer | undefined;
    let unchanged = 0;
    return App.waitFor(this.process, 'the page to stop changing', async () => {
      // As the protocol says Page.captureScreenshot answers.
      const { data } = (await this.page.send('Page.captureScreenshot', { format: 'png' })) as { data: string };
      const screenshot = Buffer.from(data, 'base64');
      unchanged = last?.equals(screenshot) ? unchanged + 1 : 0;
      last = screenshot;
      return unchanged >= 2 && screenshot;
    });
  }

  // Closes the app's window from the page, as its close button does, and resolves with
  // the app's exit code once it has quit, as it does when its window closes.
  async close() {
    if (!App.running(this.process)) throw new Error(`The app quit before its window closed, with code ${this.process.exitCode ?? this.process.signalCode}.`);
    if (App.COVERAGE) await this.savePageCoverage(App.COVERAGE);
    const exited = new Promise<number | null>((resolve) => this.process.once('exit', resolve));
    // The page goes with the window, so the call may never be answered.
    this.page.send('Runtime.evaluate', { expression: 'appWindow.close()' }).catch(() => {});
    return Promise.race([
      exited,
      // ref: false, as in waitFor.
      sleep(30_000, undefined, { ref: false }).then(() => {
        throw new Error("The app didn't quit within 30 seconds of its window closing.");
      }),
    ]);
  }

  // Ends the app if it's still running, and deletes its data folder.
  async dispose() {
    this.page.close();
    await App.end(this.process, this.dataFolder);
  }

  // What the app has printed so far.
  output() {
    return this.printed.join('');
  }

  // Has the page's coverage so far saved in folder, beside what V8 writes for the main
  // process as the app quits (see pageCoverage.cts).
  private async savePageCoverage(folder: string) {
    const file = path.join(folder, `page-${this.process.pid}.json`);
    await this.page.evaluate(`savePageCoverage(${JSON.stringify(file)})`);
    await App.waitFor(this.process, "the page's coverage to be saved", async () => fs.existsSync(file));
  }

  // The environment the app runs in: this one, but with claude out of reach. The app runs
  // claude when it finds it, in ~/.local/bin or on PATH (see
  // ui/src/components/claude-input/claudeCommand.main.ts), to show the model claude works
  // with in the text box. GitHub's machines don't have claude, so here the app gets an
  // empty home folder, HOME on macOS and Linux and USERPROFILE on Windows, and a PATH
  // without the folders that hold claude, to look as it does there.
  private static environment(dataFolder: string) {
    const home = path.join(dataFolder, 'home');
    fs.mkdirSync(home);
    // On Windows the variable is usually spelled Path, and setting PATH too would make two.
    const pathName = Object.keys(process.env).find((name) => name.toUpperCase() === 'PATH') ?? 'PATH';
    const folders = (process.env[pathName] ?? '').split(path.delimiter);
    const withoutClaude = folders.filter((folder) => !['claude', 'claude.exe', 'claude.cmd'].some((file) => fs.existsSync(path.join(folder, file))));
    return {
      ...process.env,
      HOME: home,
      USERPROFILE: home,
      [pathName]: withoutClaude.join(path.delimiter),
      // Set, it would run Electron as plain Node, as some tools set it for their own children.
      ELECTRON_RUN_AS_NODE: undefined,
      // With coverage on, pageCoverage.cts goes into the app's main process, to collect the
      // page's coverage too. NODE_OPTIONS takes a path with spaces in double quotes, with
      // each backslash doubled, as JSON.stringify writes it.
      ...(App.COVERAGE && {
        NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --require ${JSON.stringify(App.PAGE_COVERAGE)}`.trim(),
      }),
    };
  }

  // Calls check every half second until it returns something, and resolves with that.
  // It fails after a minute, saying it was waiting for what, even if a check never
  // returns, and at once if the app, app, quits. An error that check throws counts as
  // nothing yet, such as a refused connection while the app starts.
  private static async waitFor<T>(app: ChildProcess, what: string, check: () => Promise<T | undefined | false>): Promise<T> {
    const deadline = Date.now() + 60_000;
    let lastError: unknown;
    while (Date.now() < deadline) {
      if (!App.running(app)) throw new Error(`The app quit, with code ${app.exitCode ?? app.signalCode}, while waiting for ${what}.`);
      try {
        // ref: false, so a timer left running once check has answered doesn't keep the
        // tests from ending.
        const result = await Promise.race([check(), sleep(deadline - Date.now(), undefined, { ref: false })]);
        if (result) return result;
      } catch (error) {
        lastError = error;
      }
      await sleep(500);
    }
    const reason = lastError instanceof Error ? ` The last error: ${lastError.message}` : '';
    throw new Error(`Gave up waiting for ${what} after a minute.${reason}`);
  }

  private static running(app: ChildProcess) {
    return app.exitCode === null && app.signalCode === null;
  }

  // Ends app if it's still running, and deletes its data folder.
  private static async end(app: ChildProcess, dataFolder: string) {
    if (App.running(app)) {
      const exited = new Promise((resolve) => app.once('exit', resolve));
      app.kill();
      await exited;
    }
    // On Windows, Chromium's helpers can hold a file in it for a moment after the app quits.
    fs.rmSync(dataFolder, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}
