// Runs in the main process (see the top of main.ts): what the Performance page
// (PerformanceMonitor.tsx) shows of the app's processes, of the main process itself, of
// the computer and of how the app is set up, as the page asks for it, every two seconds
// while it's open (see PerformanceReading in src/lib/bridge.ts). What has passed between
// the page and the main process is counted in bridge.main.ts.
//
// The busier figures are measured only while the page reads them: the event loop's
// delay needs a timer running, and how busy the processes and the computer's cores were
// is measured from one reading to the next. So once no reading has come for IDLE_MS,
// they stop, and the next reading starts them again, measuring over START_MS before it
// answers, rather than over the whole time since the page was last open.
import os from 'node:os';
import { monitorEventLoopDelay, type ELDHistogram } from 'node:perf_hooks';
import { app } from 'electron';
import { Bridge } from '../../lib/bridge.main.ts';
import type { EventLoopDelay, ProcessReading } from '../../lib/bridge.ts';

const IDLE_MS = 10_000;
const START_MS = 500;

// How often the event loop's timer runs while it's checked, in ms. One that runs later
// than this waited on other work in the main process.
const RESOLUTION_MS = 20;

// Command-line switches that cost the app speed, when it was started with them: copying
// the page's console to the terminal (enable-logging), a port that a debugger, or a
// program checking the app, drives it through, the GPU turned off, and flags for V8.
const COSTLY_SWITCHES = ['enable-logging', 'remote-debugging-port', 'inspect', 'disable-gpu', 'disable-gpu-compositing', 'js-flags'];

// While the page reads: the event loop's delays since the last reading, the computer's
// cores' times as of the last reading, and the timer that stops it all after IDLE_MS.
let delays: ELDHistogram | undefined;
let cores: { idle: number; total: number } | undefined;
let idleTimer: ReturnType<typeof setTimeout> | undefined;

function stop() {
  delays?.disable();
  delays = undefined;
  cores = undefined;
}

// Starts measuring, unless it's going already, and waits START_MS for a first measure.
// The processes' CPU is measured from one call to app.getAppMetrics to the next, so the
// first call here starts it.
async function start() {
  if (delays) return;
  delays = monitorEventLoopDelay({ resolution: RESOLUTION_MS });
  delays.enable();
  computerCpu();
  app.getAppMetrics();
  await new Promise((resolve) => setTimeout(resolve, START_MS));
}

// How late the event loop ran its timer since the last reading, in ms (see
// EventLoopDelay), or null when it hasn't run. The histogram holds the time from one run
// to the next, in nanoseconds, so the delay is what's over RESOLUTION_MS.
function eventLoopDelay(): EventLoopDelay | null {
  if (!delays || delays.count === 0) return null;
  const late = (nanoseconds: number) => Math.max(0, nanoseconds / 1e6 - RESOLUTION_MS);
  const reading = { mean: late(delays.mean), p99: late(delays.percentile(99)), max: late(delays.max) };
  delays.reset();
  return reading;
}

// How busy the computer's cores were since the last call, in percent of all of them, or
// null on the first call, from the time each has spent idle and at work since it started.
function computerCpu(): number | null {
  const cpus = os.cpus();
  const idle = cpus.reduce((sum, { times }) => sum + times.idle, 0);
  const total = cpus.reduce((sum, { times }) => sum + (times.user + times.nice + times.sys + times.idle + times.irq), 0);
  const last = cores;
  cores = { idle, total };
  if (!last || total <= last.total) return null;
  return 100 * (1 - (idle - last.idle) / (total - last.total));
}

// The app's processes, as ProcessReading describes them.
function processes(): ProcessReading[] {
  return app.getAppMetrics().map((metric) => ({
    pid: metric.pid,
    type: metric.type,
    name: metric.name ?? metric.serviceName ?? '',
    cpu: metric.cpu.percentCPUUsage,
    // Electron gives it in kilobytes.
    memory: metric.memory.workingSetSize * 1024,
  }));
}

Bridge.handle('performance:traffic', () => Bridge.traffic());

Bridge.handle('performance:read', async (event) => {
  await start();
  clearTimeout(idleTimer);
  idleTimer = setTimeout(stop, IDLE_MS);
  const page = event.sender;
  const memory = process.memoryUsage();
  return {
    at: Date.now(),
    processes: processes(),
    page: page.getOSProcessId(),
    main: { delay: eventLoopDelay(), heapUsed: memory.heapUsed, heapTotal: memory.heapTotal, rss: memory.rss },
    traffic: Bridge.traffic(),
    computer: {
      cpu: computerCpu(),
      cores: os.availableParallelism(),
      model: os.cpus()[0]?.model.trim() ?? '',
      memory: os.totalmem(),
      freeMemory: os.freemem(),
    },
    setup: {
      versions: {
        electron: process.versions.electron,
        chrome: process.versions.chrome,
        node: process.versions.node,
      },
      devServer: app.commandLine.hasSwitch('dev-server'),
      hidden: app.commandLine.hasSwitch('hidden'),
      devTools: page.isDevToolsOpened(),
      hardwareAcceleration: app.isHardwareAccelerationEnabled(),
      gpu: Object.fromEntries(Object.entries(app.getGPUFeatureStatus()).map(([feature, status]) => [feature, String(status)])),
      zoom: page.getZoomFactor(),
      switches: COSTLY_SWITCHES.filter((name) => app.commandLine.hasSwitch(name)),
      uptime: process.uptime(),
    },
  };
});
