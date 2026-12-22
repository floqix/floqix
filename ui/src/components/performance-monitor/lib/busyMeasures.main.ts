// Runs in the main process (see the top of main.ts): the figures on the Performance page of
// how busy the app and the computer are, which are measured over time rather than read at
// once (see PerformanceMonitor.main.ts): how late the main process's event loop runs its
// timer, and how busy the app's processes and the computer's cores were.
//
// They're measured only while the page reads them: the event loop's delay needs a timer
// running, and how busy the processes and the computer's cores were is measured from one
// reading to the next. So once no reading has come for IDLE_MS, they stop, and the next
// reading starts them again, measuring over START_MS before it answers, rather than over
// the whole time since the page was last open.
import os from 'node:os';
import { monitorEventLoopDelay, type ELDHistogram } from 'node:perf_hooks';
import { app } from 'electron';
import type { EventLoopDelay, ProcessReading } from '../../../lib/bridge.ts';

export class BusyMeasures {
  private static readonly IDLE_MS = 10_000;
  private static readonly START_MS = 500;

  // How often the event loop's timer runs while it's checked, in ms. One that runs later
  // than this waited on other work in the main process.
  private static readonly RESOLUTION_MS = 20;

  // While the page reads: the event loop's delays since the last reading, the computer's
  // cores' times as of the last reading, and the timer that stops it all after IDLE_MS.
  private static delays: ELDHistogram | undefined;
  private static cores: { idle: number; total: number } | undefined;
  private static idleTimer: ReturnType<typeof setTimeout> | undefined;

  // Keeps measuring until no reading has come for IDLE_MS, first starting, unless it's
  // measuring already (see start).
  static async keepMeasuring() {
    await BusyMeasures.start();
    clearTimeout(BusyMeasures.idleTimer);
    BusyMeasures.idleTimer = setTimeout(BusyMeasures.stop, BusyMeasures.IDLE_MS);
  }

  // How late the event loop ran its timer since the last reading, in ms (see
  // EventLoopDelay), or null when it hasn't run. The histogram holds the time from one run
  // to the next, in nanoseconds, so the delay is what's over RESOLUTION_MS.
  static eventLoopDelay(): EventLoopDelay | null {
    const delays = BusyMeasures.delays;
    if (!delays || delays.count === 0) return null;
    const late = (nanoseconds: number) => Math.max(0, nanoseconds / 1e6 - BusyMeasures.RESOLUTION_MS);
    const reading = { mean: late(delays.mean), p99: late(delays.percentile(99)), max: late(delays.max) };
    delays.reset();
    return reading;
  }

  // How busy the computer's cores were since the last call, in percent of all of them, or
  // null on the first call, from the time each has spent idle and at work since it started.
  static computerCpu(): number | null {
    const cpus = os.cpus();
    const idle = cpus.reduce((sum, { times }) => sum + times.idle, 0);
    const total = cpus.reduce((sum, { times }) => sum + (times.user + times.nice + times.sys + times.idle + times.irq), 0);
    const last = BusyMeasures.cores;
    BusyMeasures.cores = { idle, total };
    if (!last || total <= last.total) return null;
    return 100 * (1 - (idle - last.idle) / (total - last.total));
  }

  // The app's processes, as ProcessReading describes them, each with how busy it was since
  // the last reading (see start).
  static processes(): ProcessReading[] {
    return app.getAppMetrics().map((metric) => ({
      pid: metric.pid,
      type: metric.type,
      name: metric.name ?? metric.serviceName ?? '',
      // Already a share of all the computer's cores: Electron divides Chromium's figure,
      // a share of one core, by how many there are.
      cpu: metric.cpu.percentCPUUsage,
      // Electron gives it in kilobytes.
      memory: metric.memory.workingSetSize * 1024,
    }));
  }

  // Starts measuring, unless it's going already, and waits START_MS for a first measure.
  // The processes' CPU is measured from one call to app.getAppMetrics to the next, so the
  // first call here starts it.
  private static async start() {
    if (BusyMeasures.delays) return;
    BusyMeasures.delays = monitorEventLoopDelay({ resolution: BusyMeasures.RESOLUTION_MS });
    BusyMeasures.delays.enable();
    BusyMeasures.computerCpu();
    app.getAppMetrics();
    await new Promise((resolve) => setTimeout(resolve, BusyMeasures.START_MS));
  }

  private static stop() {
    BusyMeasures.delays?.disable();
    BusyMeasures.delays = undefined;
    BusyMeasures.cores = undefined;
  }
}
