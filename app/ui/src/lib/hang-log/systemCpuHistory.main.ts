// How busy the system's cores were lately, for the hang log (see HangLog), as other programs can
// slow the app down too.
import { CpuTimes } from '../cpuTimes.main.ts';
import { LatestItems } from '../latestItems.ts';

export class SystemCpuHistory {
  private static readonly EVERY_MS = 1_000;
  // Five minutes of them.
  private static readonly KEPT = 300;

  // The cores' times as of each moment (at, a performance.now() time), the latest last.
  private readonly readings = new LatestItems<{ at: number; times: CpuTimes }>(SystemCpuHistory.KEPT);

  // Starts reading the cores' times, which goes on for as long as the app runs.
  start() {
    this.readings.add(SystemCpuHistory.read());
    setInterval(() => this.readings.add(SystemCpuHistory.read()), SystemCpuHistory.EVERY_MS);
  }

  // How busy the cores were from from to to, in percent of all of them, with up to EVERY_MS on
  // either side, or nothing when that isn't known.
  between(from: number, to: number) {
    const readings = this.readings.all();
    const before = readings.findLast(({ at }) => at <= from) ?? readings.at(0);
    const after = readings.find(({ at }) => at >= to) ?? SystemCpuHistory.read();
    return before && after.times.busySince(before.times);
  }

  private static read() {
    return { at: performance.now(), times: new CpuTimes() };
  }
}
