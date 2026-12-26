import type { ChannelTraffic } from '../bridge.ts';

// The messages on one channel between the page and the main process, added up as each
// passes, for the Performance page (see ChannelTraffic in bridge.ts, and Bridge.traffic in
// bridge.main.ts): how many there were, and the main process's time on them, in ms.
export class ChannelTrafficTotal {
  private readonly channel: string;
  private readonly direction: ChannelTraffic['direction'];
  private count = 0;
  private busyMs = 0;
  private answerMs = 0;

  // The total for the messages on channel that the page asked (request) or the main
  // process told it (event), with none recorded yet.
  constructor(channel: string, direction: ChannelTraffic['direction']) {
    this.channel = channel;
    this.direction = direction;
  }

  // A message on the channel, and the main process's time on it: all of which it was busy
  // (busyMs), and until it was answered (answerMs).
  record(busyMs: number, answerMs: number) {
    this.count += 1;
    this.busyMs += busyMs;
    this.answerMs += answerMs;
  }

  // The messages added up, as ChannelTraffic has them, as a copy.
  traffic(): ChannelTraffic {
    return { channel: this.channel, direction: this.direction, count: this.count, busyMs: this.busyMs, answerMs: this.answerMs };
  }
}
