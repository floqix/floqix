// Runs in the main process (see the top of main.ts): the figures of how busy the app and the
// computer are, which are measured over time rather than read at once, for the Performance
// page (see PerformanceMonitor.main.ts) and for the Performance tab of a chat's side panel
// (see ChatPerformance.main.ts): how late the main process's event loop runs its timer, and
// how busy the app's processes, each claude it started, with what runs under it, and the
// computer's cores were.
//
// They're measured only while either reads them: the event loop's delay needs a timer
// running, and how busy the processes and the computer's cores were is measured from one
// reading to the next. So once no reading has come for IDLE_MS, they stop, and the next
// reading starts them again, measuring over START_MS before it answers, rather than over
// the whole time since the last one.
import os from 'node:os';
import { monitorEventLoopDelay, type ELDHistogram } from 'node:perf_hooks';
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';
import type { ClaudeProcessReading, EventLoopDelay, ProcessReading } from '../bridge.ts';
import { ClaudeProcessMeasures } from './claude-process-measures/claudeProcessMeasures.main.ts';
import { SystemProcesses } from './system-processes/systemProcesses.main.ts';

export class BusyMeasures {
  private static readonly IDLE_MS = 10_000;
  private static readonly START_MS = 500;

  // How often the event loop's timer runs while it's checked, in ms. One that runs later
  // than this waited on other work in the main process.
  private static readonly RESOLUTION_MS = 20;

  // While something reads: the event loop's delays since the last reading, the computer's
  // cores' times as of the last reading, and the timer that stops it all after IDLE_MS.
  private static delays: ELDHistogram | undefined;
  private static cores: { idle: number; total: number } | undefined;
  private static idleTimer: ReturnType<typeof setTimeout> | undefined;

  // What the claude processes, and all the computer's others, had used as of the last
  // reading of them.
  private static readonly claudes = new ClaudeProcessMeasures();

  // Keeps measuring until no reading has come for IDLE_MS, the claude processes with the
  // IDs claudes among the rest, first starting what isn't measured already (see start and
  // startOnClaudes).
  static async keepMeasuring(claudes: number[]) {
    // Starting can take longer than what's left until it would stop.
    clearTimeout(BusyMeasures.idleTimer);
    await Promise.all([BusyMeasures.start(), BusyMeasures.startOnClaudes(claudes)]);
    // Another reading may have come meanwhile, and set it.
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

  // The claude processes with the IDs claudes, each with everything still running under
  // it, and how busy they were since the last reading (see ClaudeProcessMeasures), once
  // keepMeasuring has started on them, or null when the computer's processes couldn't be
  // read. One that has ended is left out. With none to measure, the computer's processes
  // aren't read.
  static async claudeProcesses(claudes: number[]): Promise<ClaudeProcessReading[] | null> {
    if (claudes.length === 0) return [];
    const processes = await SystemProcesses.list();
    if (!processes) return null;
    // Timed as the list comes rather than as it's asked for: the first on Windows waits
    // about a second for PowerShell to start.
    return BusyMeasures.claudes.measure(processes, Date.now(), claudes, os.availableParallelism());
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
    await sleep(BusyMeasures.START_MS);
  }

  // Starts measuring the claude processes with the IDs claudes, unless they're measured
  // already, and waits START_MS for a first measure: from one reading of the computer's
  // processes to the next, so the first here starts it. A reading from more than IDLE_MS
  // ago, as when no claude ran since, is too old to measure from.
  private static async startOnClaudes(claudes: number[]) {
    if (claudes.length === 0 || BusyMeasures.claudes.hasReadingSince(Date.now() - BusyMeasures.IDLE_MS)) return;
    await BusyMeasures.claudeProcesses(claudes);
    await sleep(BusyMeasures.START_MS);
  }

  private static stop() {
    BusyMeasures.delays?.disable();
    BusyMeasures.delays = undefined;
    BusyMeasures.cores = undefined;
    BusyMeasures.claudes.forget();
    SystemProcesses.stop();
  }
}
