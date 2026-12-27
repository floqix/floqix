// Loaded into the app's main process, ahead of main.ts, by every test (see AppEnvironment,
// which gives it to the app with --require in NODE_OPTIONS): mocks of what differs
// from one machine and one run to the next, which the tests' screenshots would otherwise
// catch.
//
// - The clock: it reads E2E_NOW (a Date.now() time) as the app starts, and moves on from
//   there at its usual pace, in the main process and in the window's page alike, so a
//   message's time and a turn's start are the same in every run. In the main process, it
//   also leaves out the time its JavaScript was held up (see leaveOutStalls), so a slow
//   machine's pauses don't lengthen how long a turn took.
// - The time zone and the language the page writes dates and numbers in: UTC and US
//   English.
// - The internet: whatever the app asks of it through Chromium's network stack (net.fetch),
//   such as the latest release, is answered here. GitHub's latest release is
//   E2E_LATEST_RELEASE, as GitHub's API gives one, in JSON, or when that's unset, none;
//   the repository's releases are E2E_RELEASES, as GitHub's API lists them, in JSON, or
//   when that's unset, none; the latest host server is E2E_HOST_SERVER, as floqix.com says
//   it, in JSON, or when that's unset, none; anything else isn't there.
// - The system clipboard: what the app copies is kept here rather than on yours.
// - How fast the page draws: at most E2E_FRAMES_PER_SECOND frames a second, or when that's
//   unset, as many as it does otherwise.
//
// It's CommonJS, as --require loads it, and runs before Electron has set up its electron
// module, which Electron does before the next tick, so before the app's window opens.

// The parts of Electron's API used here, as the tests don't install Electron's types.
type Debugger = { attach(): void; isAttached(): boolean; sendCommand(method: string, params?: object): Promise<unknown> };
type Session = { registerPreloadScript(script: { type: 'frame'; filePath: string }): string };
type WebContents = { getType(): string; debugger: Debugger; session: Session; setFrameRate(framesPerSecond: number): void };
type ElectronApp = {
  on(event: 'web-contents-created', listener: (event: unknown, contents: WebContents) => void): void;
  whenReady(): Promise<void>;
  getPath(name: 'userData'): string;
};
type Protocol = { handle(scheme: string, handler: (request: Request) => Response): void };
type Clipboard = { writeText(text: string): void; readText(): string };
type Electron = { app: ElectronApp; protocol: Protocol; clipboard: Clipboard };

const fs: typeof import('node:fs') = require('node:fs');
const path: typeof import('node:path') = require('node:path');

// GitHub's API for the repository's latest release, and for its releases, as the app asks
// it (see app/ui/src/lib/app-updates/appUpdates.main.ts).
const LATEST_RELEASE = 'https://api.github.com/repos/floqix/floqix/releases/latest';
const RELEASES = 'https://api.github.com/repos/floqix/floqix/releases?per_page=30';

// Where floqix.com says which version of the host server is the latest, as the app asks it
// (see app/ui/src/lib/latest-host-version/latestHostVersion.main.ts).
const HOST_SERVER = 'https://floqix.com/host-server.json';

// The time zone and the language the page works in.
const TIME_ZONE = 'UTC';
const LOCALE = 'en-US';

// Moves the clock of the JavaScript it runs in by offset, in milliseconds: Date.now() and
// a new Date() with no time given, which are all the app reads the clock with, then give
// the time offset from now. Date stays Date otherwise, so a date made from a time, and
// instanceof, work as they do. The page runs it too, from its source (see
// pinPageClockAndPlace), so it uses nothing from outside itself.
function pinClock(offset: number) {
  const realNow = Date.now.bind(Date);
  const RealDate = Date;
  Date.now = () => realNow() + offset;
  globalThis.Date = new Proxy(RealDate, {
    construct: (target, args, newTarget) => Reflect.construct(target, args.length === 0 ? [RealDate.now()] : args, newTarget),
    apply: () => new RealDate(RealDate.now()).toString(),
  });
}

// Leaves out of Date.now() the time that the JavaScript it runs in is held up, as it is
// when the main process is too busy to run it, a second at a time on GitHub's Windows
// runners. A timer that should come every TICK keeps count: the clock goes on as it did
// for up to TICK and HELD_UP past the timer's last turn, then waits for it, and when the
// timer comes late by more than that, the rest is left out. The mock claude prints each line
// of a turn at its time by this clock (see PrintingTurn in app/ui/src/lib/claude-cli/
// mock-claude-cli/), so a turn takes as long by it as it's scripted to, and "Worked for" says
// the same in every run, whenever the JavaScript is held up in it, and for however long. The
// clock never goes back, as nothing reads it while the JavaScript is held up.
// performance.now(), which the app measures how busy it is with, still counts it all.
function leaveOutStalls() {
  const TICK = 20;
  const HELD_UP = 50;
  const pinned = Date.now;
  let left = 0;
  let lastTick = pinned();
  // How much of the time since the timer's last turn is left out, at now.
  const pending = (now: number) => Math.max(0, now - lastTick - TICK - HELD_UP);
  setInterval(() => {
    const now = pinned();
    left += pending(now);
    lastTick = now;
  }, TICK).unref();
  Date.now = () => {
    const now = pinned();
    return now - left - pending(now);
  };
}

// How far the clock moves, so that it says E2E_NOW now, or 0 when that's unset.
function clockOffset() {
  const now = Number(process.env.E2E_NOW);
  return Number.isFinite(now) ? now - Date.now() : 0;
}

// Keeps what the app copies here, and gives it back when the app pastes, rather than put
// it on the system's clipboard.
function mockClipboard(clipboard: Clipboard) {
  let copied = '';
  const writeText = (text: string) => {
    copied = String(text);
  };
  clipboard.writeText = writeText;
  clipboard.readText = () => copied;
  if (clipboard.writeText !== writeText) console.error("Couldn't mock the clipboard, so what the app copies goes on the system's.");
}

// Answers whatever the app fetches from the internet: each URL that answers has some JSON
// for with that, and anything else as not there. It comes through here once Electron is
// ready, as protocol needs it to be, which is before the app's first look for a release.
function mockInternet(app: ElectronApp, protocol: Protocol, answers: Map<string, string>) {
  app.whenReady().then(() => {
    protocol.handle('https', (request) => {
      const answer = answers.get(request.url);
      if (answer) return new Response(answer, { headers: { 'Content-Type': 'application/json' } });
      return new Response('Not Found', { status: 404 });
    });
  });
}

// Moves the page's clock as the main process's moved, by offset, and has it write dates
// and numbers in TIME_ZONE and LOCALE, from before the page runs a line. A preload of the
// page's moves the clock, in the page's own world, from a file in the app's data folder,
// which the test deletes after.
function pinPageClockAndPlace(app: ElectronApp, offset: number) {
  const clock = path.join(app.getPath('userData'), 'e2e-clock.js');
  fs.mkdirSync(path.dirname(clock), { recursive: true });
  fs.writeFileSync(clock, `require('electron').contextBridge.executeInMainWorld({ func: ${pinClock.toString()}, args: [${offset}] });\n`);
  let preloaded = false;
  app.on('web-contents-created', (_event, contents) => {
    // The window's page, which is offscreen in an app run hidden, as the tests run it.
    if (!['window', 'offscreen'].includes(contents.getType())) return;
    // Before main.ts loads the page into the window, once for the window's session.
    if (!preloaded) contents.session.registerPreloadScript({ type: 'frame', filePath: clock });
    preloaded = true;
    const page = contents.debugger;
    // pageCoverage.cts, when it's loaded too, uses the same connection to the page.
    if (!page.isAttached()) page.attach();
    // Sent before main.ts loads the page into the window, so the page's first line
    // already finds them.
    const commands: [string, object][] = [
      ['Emulation.setTimezoneOverride', { timezoneId: TIME_ZONE }],
      ['Emulation.setLocaleOverride', { locale: LOCALE }],
    ];
    Promise.all(commands.map(([method, params]) => page.sendCommand(method, params))).catch((error) =>
      console.error(`Couldn't set the page's time zone and language: ${error}`),
    );
  });
}

// Has the window's page draw at most framesPerSecond frames a second. Electron takes that only
// of a page that's offscreen, as it is in an app run hidden.
function drawSlowly(app: ElectronApp, framesPerSecond: number) {
  app.on('web-contents-created', (_event, contents) => {
    if (contents.getType() === 'offscreen') contents.setFrameRate(framesPerSecond);
  });
}

// Only in the app's main process: NODE_OPTIONS reaches every Node the app starts, too.
if ('type' in process && process.type === 'browser') {
  const offset = clockOffset();
  pinClock(offset);
  leaveOutStalls();
  process.env.TZ = TIME_ZONE;
  process.nextTick(() => {
    // As the electron module is, for the parts used here (see above).
    const { app, protocol, clipboard } = require('electron') as Electron;
    mockClipboard(clipboard);
    // Only what the test gives an answer for, so anything else isn't there.
    const answers = new Map<string, string>();
    if (process.env.E2E_LATEST_RELEASE) answers.set(LATEST_RELEASE, process.env.E2E_LATEST_RELEASE);
    if (process.env.E2E_RELEASES) answers.set(RELEASES, process.env.E2E_RELEASES);
    if (process.env.E2E_HOST_SERVER) answers.set(HOST_SERVER, process.env.E2E_HOST_SERVER);
    mockInternet(app, protocol, answers);
    pinPageClockAndPlace(app, offset);
    if (process.env.E2E_FRAMES_PER_SECOND) drawSlowly(app, Number(process.env.E2E_FRAMES_PER_SECOND));
  });
}
