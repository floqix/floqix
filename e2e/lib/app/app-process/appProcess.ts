import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { AppEnvironment } from './appEnvironment.ts';
import type { AppFolders } from '../../app-folders/appFolders.ts';
import { DevTools } from '../../dev-tools/devTools.ts';
import { ElectronExecutable } from './electron-executable/electronExecutable.ts';
import type { AppOptions } from '../../interfaces/AppOptions.ts';
import { TimeLimit } from '../../timeLimit.ts';
import { Wait } from '../../wait.ts';

// The app's process: Electron, running the app from app/ui/ on what `npm run build` put in
// app/ui/dist/, as `npm start` runs it, but hidden (see app/ui/main.ts), so it never shows a
// window, here or on GitHub's runners, in the folders a test starts it in (see
// AppFolders), with what it prints kept, for when the test fails.
export class AppProcess {
  private static readonly UI = path.join(import.meta.dirname, '..', '..', '..', '..', 'app', 'ui');
  // How long the app may take to quit once its window has closed. It takes about a second, but
  // Electron has taken nearly a minute to end while several sessions ran their tests at once.
  private static readonly QUIT_MS = 120_000;

  // The process's ID, which names the file of its page's coverage (see AppCoverage).
  readonly pid?: number;
  private readonly child: ChildProcess;
  private readonly printed: string[] = [];

  private constructor(child: ChildProcess) {
    this.child = child;
    this.pid = child.pid;
    child.stdout?.on('data', (chunk: Buffer) => this.printed.push(chunk.toString()));
    child.stderr?.on('data', (chunk: Buffer) => this.printed.push(chunk.toString()));
  }

  // Starts the app in folders, as options say (see AppOptions), with its clock at now as
  // it starts.
  static async start(folders: AppFolders, options: AppOptions, now: number) {
    AppProcess.checkBuilt();
    const child = spawn(await ElectronExecutable.path(), AppProcess.commandLine(folders, options), {
      cwd: folders.start,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: AppEnvironment.of(folders, options, now),
    });
    return new AppProcess(child);
  }

  // Connects to the app's page over Chromium's DevTools protocol, once the app has opened
  // its window.
  async connectToPage() {
    const address = await Wait.until("the app's DevTools port", async () => this.devToolsAddress(), { app: this });
    const page = await Wait.until("the app's page", () => DevTools.pageAt(address), { app: this });
    return DevTools.connect(page);
  }

  // Connects to the page in the app's page's frame, such as a preview's, once there is one.
  async connectToFrame() {
    const frame = await Wait.until("the page in a frame of the app's page", async () => DevTools.frameAt(this.devToolsAddress() ?? ''), { app: this });
    return DevTools.connect(frame);
  }

  // What the app has printed so far.
  output() {
    return this.printed.join('');
  }

  // The first line the app has printed that pattern finds, if any.
  lineMatching(pattern: RegExp) {
    return this.output()
      .split(/\r?\n/)
      .find((line) => pattern.test(line));
  }

  isRunning() {
    return this.child.exitCode === null && this.child.signalCode === null;
  }

  // Throws if the app has quit, saying that it did so when, as in "while waiting for the
  // page", and with what code.
  checkRunning(when: string) {
    if (!this.isRunning()) throw new Error(`The app quit ${when}, with code ${this.child.exitCode ?? this.child.signalCode}.`);
  }

  // Does quit, which has the app quit, such as a click on its window's close button, and
  // resolves with the app's exit code once it has, or undefined when a signal ended it, or
  // fails if it hasn't within QUIT_MS.
  async exitAfter(quit: () => Promise<unknown>) {
    const exited = this.exited();
    // The page goes with the window, so its last call may never be answered.
    quit().catch(() => {});
    const { code } = await TimeLimit.on(exited, AppProcess.QUIT_MS, `The app didn't quit within ${AppProcess.QUIT_MS / 1000} seconds of its window closing.`);
    return code;
  }

  // Ends the app if it's still running.
  async end() {
    if (!this.isRunning()) return;
    const exited = this.exited();
    this.child.kill();
    await exited;
  }

  // error, which kept the app from starting, with what the app printed, once the app has
  // ended.
  async failedToStart(error: unknown) {
    await this.end();
    return new Error(`${error instanceof Error ? error.message : error}\nThe app printed:\n${this.output()}`);
  }

  // Throws unless the app is built, as the tests run what's built.
  private static checkBuilt() {
    if (!fs.existsSync(path.join(AppProcess.UI, 'dist', 'index.html'))) throw new Error("The app isn't built: run npm run build in app/ui/ first.");
  }

  // The app's command line: hidden, unless options have it shown, when it goes on drawing
  // while another test's app covers its window, which Chromium stops otherwise; with its data
  // in folders, its DevTools on a port that Chromium picks and prints as it starts (port 0),
  // its page's console printed, and rendering on the CPU, as GitHub's runners have no GPU, and
  // a GPU antialiases the edges of icons a little differently; with Chromium's fake
  // microphone, which beeps twice a second, as GitHub's runners have none, and yours would
  // hear the room; with no hang logged, unless options say so; then the mock claude and the
  // rest of what options ask for.
  private static commandLine(folders: AppFolders, options: AppOptions) {
    return [
      AppProcess.UI,
      options.shown ? '--disable-backgrounding-occluded-windows' : '--hidden',
      `--user-data-dir=${folders.data}`,
      '--remote-debugging-port=0',
      '--enable-logging',
      '--disable-gpu',
      '--use-fake-device-for-media-stream',
      ...(options.logsHangs ? [] : ['--no-hang-log']),
      ...AppProcess.mockClaude(folders, options),
      ...(options.args ?? []),
    ];
  }

  // The flag for the mock claude that options ask for, if any (see AppOptions):
  // the app's own, or one that answers with the turns given, from a file in folders.
  private static mockClaude(folders: AppFolders, options: AppOptions) {
    if (options.summingClaude) return ['--mock-claude'];
    if (!options.claude) return [];
    const script = { turns: options.claude, outputs: options.outputs ?? {}, ...(options.models ? { models: options.models } : {}) };
    return [`--mock-claude=${folders.write(['claude-turns.json'], JSON.stringify(script))}`];
  }

  // Where Chromium's DevTools listen, once the app has printed it.
  private devToolsAddress() {
    return /DevTools listening on ws:\/\/([^/\s]+)\//.exec(this.output())?.[1];
  }

  // Resolves with the app's exit code once it has quit, which a signal that ended it leaves out.
  private exited() {
    return new Promise<{ code?: number }>((resolve) => this.child.once('exit', (code) => resolve({ code: code ?? undefined })));
  }
}
