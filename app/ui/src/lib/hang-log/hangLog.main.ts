// Runs in the main process (see the top of main.ts): the log of when the app was slow or couldn't be
// used, so that it can be explained afterwards: each hang of the page, which the page reports once
// it's over (see PageHangLog), with what the main process and the system did meanwhile, and what the
// page can't report itself: a hang of the main process, and that the page doesn't respond, or has
// gone. What each says is in "Reading an entry" in CLAUDE.md, beside this file.
//
// It publishes each as an event on the app's event bus, whose store keeps it over restarts, and which
// the Performance page's Events tab lists. None has anything of yours in it, such as a name, a
// message or a file's path. While the system sleeps, nothing hangs, however late what the app does
// then comes.
import { app, BrowserWindow, powerMonitor, type WebContents } from 'electron';
import { AppEventBus } from '../appEventBus.main.ts';
import { AppFlags } from '../app-flags/appFlags.main.ts';
import type { PageHangReport } from '../bridge.ts';
import { Bridge } from '../bridge/bridge.main.ts';
import { MainProcessHangEvent } from './bus-events/mainProcessHangEvent.main.ts';
import { PageHangEvent } from './bus-events/pageHangEvent.main.ts';
import { PageResponsiveEvent } from './bus-events/pageResponsiveEvent.main.ts';
import { PageUnresponsiveEvent } from './bus-events/pageUnresponsiveEvent.main.ts';
import { RendererProcessGoneEvent } from './bus-events/rendererProcessGoneEvent.main.ts';
import { EventLoopDelays } from './eventLoopDelays.main.ts';
import { HangLimit } from './hangLimit.main.ts';
import { SystemCpuHistory } from './systemCpuHistory.main.ts';
import { SystemSleep } from './systemSleep.main.ts';

export class HangLog {
  private static readonly IS_ON = !AppFlags.NO_HANG_LOG.isGiven();

  private static readonly delays = new EventLoopDelays((from, to, cpuMs) => HangLog.logMainProcessHang(from, to, cpuMs));
  private static readonly systemCpu = new SystemCpuHistory();
  private static readonly sleep = new SystemSleep();
  private static readonly limit = new HangLimit();

  // How long the page hasn't answered a click or a key, at least, when Chromium says that it doesn't
  // respond.
  private static readonly UNRESPONSIVE_MS = 15_000;

  // When Chromium said so, a performance.now() time, while the page doesn't respond.
  private static unresponsiveAt?: number;

  static {
    Bridge.handle('performance:log-page-hang', (_event, hang) => {
      if (HangLog.IS_ON) HangLog.logPageHang(hang);
    });
  }

  // Starts watching the main process, and the page in win, the app's window, once the app is ready.
  static watch(win: BrowserWindow) {
    if (!HangLog.IS_ON) return;
    HangLog.sleep.follow(powerMonitor);
    HangLog.systemCpu.start();
    HangLog.delays.start();
    HangLog.watchPage(win.webContents);
  }

  private static watchPage(page: WebContents) {
    page.on('unresponsive', () => {
      const now = performance.now();
      if (HangLog.sleep.overlaps(now - HangLog.UNRESPONSIVE_MS, now)) return;
      HangLog.unresponsiveAt = now;
      AppEventBus.bus.publish(new PageUnresponsiveEvent(HangLog.appAt(now)));
    });
    page.on('responsive', () => {
      if (HangLog.unresponsiveAt === undefined) return;
      const now = performance.now();
      AppEventBus.bus.publish(new PageResponsiveEvent({ ms: now - HangLog.unresponsiveAt, ...HangLog.appAt(now) }));
      HangLog.unresponsiveAt = undefined;
    });
    page.on('render-process-gone', (_event, { reason, exitCode }) => {
      AppEventBus.bus.publish(new RendererProcessGoneEvent({ reason, exitCode, ...HangLog.appAt(performance.now()) }));
    });
  }

  private static logPageHang({ kind, startedAt, ...hang }: PageHangReport) {
    const from = performance.now() - (Date.now() - startedAt);
    const to = from + hang.ms;
    if (!HangLog.takes(kind, from, to)) return;
    const mainProcess = { longestDelay: HangLog.delays.longestBetween(from, to), ...HangLog.busiestChannel(from, to) };
    const details = { kind, startedAt: HangLog.dateOf(from), ...hang, mainProcess, ...HangLog.around(from, to) };
    AppEventBus.bus.publish(new PageHangEvent(details));
  }

  private static logMainProcessHang(from: number, to: number, cpuMs: number) {
    const ms = to - from;
    // In the background, the system may run an idle app's timers late by itself, as macOS does (App
    // Nap).
    if (!BrowserWindow.getFocusedWindow() && cpuMs < ms / 10) return;
    if (!HangLog.takes('main process', from, to)) return;
    const details = { startedAt: HangLog.dateOf(from), ms, cpuMs, ...HangLog.busiestChannel(from, to), ...HangLog.around(from, to) };
    AppEventBus.bus.publish(new MainProcessHangEvent(details));
  }

  // Whether the log takes a hang of kind, which went on from from to to.
  private static takes(kind: string, from: number, to: number) {
    return !HangLog.sleep.overlaps(from, to) && HangLog.limit.allows(kind, to - from);
  }

  private static busiestChannel(from: number, to: number) {
    const busiest = Bridge.busiestChannel(from, to);
    return { busiestChannel: busiest?.channel, busiestChannelMs: busiest?.ms };
  }

  // What each hang, which went on from from to to, has last: how busy the system was, the app as it
  // started, and how many hangs the log has left out since the one before.
  private static around(from: number, to: number) {
    return { systemCpu: HangLog.systemCpu.between(from, to), ...HangLog.appAt(from), leftOut: HangLog.limit.takeLeftOut() || undefined };
  }

  // The app's version, and how long it had been running at a performance.now() time, in seconds.
  private static appAt(time: number) {
    return { appVersion: app.getVersion(), uptime: time / 1_000 };
  }

  // The date and time at a performance.now() time of lately.
  private static dateOf(time: number) {
    return new Date(Date.now() - (performance.now() - time)).toISOString();
  }
}
