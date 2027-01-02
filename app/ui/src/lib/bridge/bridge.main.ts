// Runs in the main process (see the top of main.ts): how the main process answers what the
// page asks and tells it things, on the channels in bridge.ts, which TypeScript checks
// each call against.
import { BrowserWindow, ipcMain, type IpcMainInvokeEvent, type WebContents } from 'electron';
import type { ChannelTraffic, Events, Requests } from '../bridge.ts';
import { BusyMessages } from './busyMessages.main.ts';
import { ChannelTrafficTotal } from './channelTrafficTotal.main.ts';

export class Bridge {
  // What has passed on each channel since the app started, for the Performance page (see
  // ChannelTraffic in bridge.ts and PerformanceMonitor.main.ts), by direction and channel.
  // Counting costs a clock reading and an addition per message, so it's always on, and the
  // page sees what happened before it opened.
  private static readonly passed = new Map<string, ChannelTrafficTotal>();

  // The latest of them that kept the main process busy, for the hang log (see HangLog).
  private static readonly busy = new BusyMessages();

  // What has passed on each channel since the app started, as copies.
  static traffic(): ChannelTraffic[] {
    return [...Bridge.passed.values()].map((total) => total.traffic());
  }

  // The channel whose messages kept the main process busy longest between from and to, both
  // performance.now() times of the last minute or so, and for how long of that, in ms, or
  // nothing when none did.
  static busiestChannel(from: number, to: number) {
    return Bridge.busy.busiestChannel(from, to);
  }

  // Answers the page's requests on channel (see Requests) with handler, which gets the
  // request's event, for the page that asked (event.sender), and its arguments, and returns
  // the answer, or a promise of it: one signature for each. Each answer is counted (see
  // traffic): the time until handler returns, when the main process can do nothing else,
  // and the time until the answer is ready.
  static handle<C extends keyof Requests>(
    channel: C,
    handler: (event: IpcMainInvokeEvent, ...args: Parameters<Requests[C]>) => Promise<ReturnType<Requests[C]>>,
  ): void;
  static handle<C extends keyof Requests>(
    channel: C,
    handler: (event: IpcMainInvokeEvent, ...args: Parameters<Requests[C]>) => ReturnType<Requests[C]>,
  ): void;
  static handle<C extends keyof Requests>(
    channel: C,
    handler: (event: IpcMainInvokeEvent, ...args: Parameters<Requests[C]>) => unknown,
  ): void {
    // The arguments come from the page, which sends them as Requests says (see
    // preload.ts). Each handler still checks what it can't trust, such as an ID.
    ipcMain.handle(channel, async (event, ...args) => {
      const started = performance.now();
      // An async function runs handler at once, up to its first await, and turns what it
      // throws into a rejection, so the time it was busy is known either way.
      const answer = (async () => handler(event, ...(args as Parameters<Requests[C]>)))();
      const busyMs = performance.now() - started;
      Bridge.busy.record(channel, started, busyMs);
      try {
        return await answer;
      } finally {
        Bridge.count('request', channel, busyMs, performance.now() - started);
      }
    });
  }

  // Tells the page in contents something on channel (see Events), unless the page has gone.
  // Each is counted (see traffic), with the time it takes to send, as Electron copies what
  // it's sent there and then.
  static send<C extends keyof Events>(contents: WebContents, channel: C, ...args: Events[C]): void {
    if (contents.isDestroyed()) return;
    const started = performance.now();
    contents.send(channel, ...args);
    const busyMs = performance.now() - started;
    Bridge.busy.record(channel, started, busyMs);
    Bridge.count('event', channel, busyMs, busyMs);
  }

  // Tells the page in every window something on channel, as send tells the one in contents.
  static sendToAll<C extends keyof Events>(channel: C, ...args: Events[C]): void {
    for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, channel, ...args);
  }

  private static count(direction: ChannelTraffic['direction'], channel: string, busyMs: number, answerMs: number) {
    const key = `${direction} ${channel}`;
    const total = Bridge.passed.get(key) ?? new ChannelTrafficTotal(channel, direction);
    total.record(busyMs, answerMs);
    Bridge.passed.set(key, total);
  }
}
