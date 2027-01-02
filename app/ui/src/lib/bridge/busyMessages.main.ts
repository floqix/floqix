// The messages between the page and the main process that lately kept the main process busy, so
// that the hang log can say which channel's did while the app hung (see Bridge.busiestChannel in
// bridge.main.ts).
import { LatestItems } from '../latestItems.ts';

export class BusyMessages {
  // How many it keeps, the last minute's and more, as few messages take LEAST_MS.
  private static readonly KEPT = 5_000;
  private static readonly LEAST_MS = 0.1;

  private readonly messages = new LatestItems<{ channel: string; from: number; to: number }>(BusyMessages.KEPT);

  // A message on channel kept the main process busy for ms, from from on, a performance.now() time.
  record(channel: string, from: number, ms: number) {
    if (ms >= BusyMessages.LEAST_MS) this.messages.add({ channel, from, to: from + ms });
  }

  // The channel whose messages kept the main process busy longest between from and to, both
  // performance.now() times, and for how long of that, in ms, or nothing when none did.
  busiestChannel(from: number, to: number) {
    const byChannel = new Map<string, number>();
    for (const message of this.messages.all()) {
      const ms = Math.min(message.to, to) - Math.max(message.from, from);
      if (ms > 0) byChannel.set(message.channel, (byChannel.get(message.channel) ?? 0) + ms);
    }
    const [busiest] = [...byChannel].sort(([, a], [, b]) => b - a);
    return busiest && { channel: busiest[0], ms: busiest[1] };
  }
}
