// How late the main process's event loop ran lately, for the hang log (see HangLog). It has a
// timer run every EVERY_MS: one that runs late waited for other work, which kept the main process
// from everything else too, such as answering the page.
import { LatestItems } from '../latestItems.ts';

export class EventLoopDelays {
  private static readonly EVERY_MS = 100;
  // Five minutes of them.
  private static readonly KEPT = 3_000;
  // How late the timer has to run for the main process to have hung: as long as a click that takes
  // long to show (see PageHangs).
  private static readonly HANG_MS = 200;

  private readonly onHang: (from: number, to: number, cpuMs: number) => void;
  private readonly now: () => number;
  // When the timer was to run, and when it did, the latest last, all performance.now() times.
  private readonly runs = new LatestItems<{ due: number; ran: number }>(EventLoopDelays.KEPT);
  private due = Infinity;
  private cpu = process.cpuUsage();

  // onHang is told of each hang of the main process, as it ends: from when to when, and how much CPU
  // time the main process used meanwhile, in ms. A test gives a clock of its own (now).
  constructor(onHang: (from: number, to: number, cpuMs: number) => void, now = () => performance.now()) {
    this.onHang = onHang;
    this.now = now;
  }

  // Starts the timer, which runs for as long as the app does.
  start() {
    this.due = this.now() + EventLoopDelays.EVERY_MS;
    setInterval(() => this.run(), EventLoopDelays.EVERY_MS);
  }

  // How late the timer ran at most between from and to, in ms.
  longestBetween(from: number, to: number) {
    const runs = [...this.runs.all(), { due: this.due, ran: this.now() }].filter(({ due, ran }) => due < to && ran > from);
    return Math.max(0, ...runs.map(({ due, ran }) => ran - due));
  }

  private run() {
    const { due } = this;
    const ran = this.now();
    const { user, system } = process.cpuUsage(this.cpu);
    this.cpu = process.cpuUsage();
    this.runs.add({ due, ran });
    this.due = ran + EventLoopDelays.EVERY_MS;
    if (ran - due >= EventLoopDelays.HANG_MS) this.onHang(due, ran, (user + system) / 1_000);
  }
}
