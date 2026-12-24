import type { Load } from '@/pages/session-hardware-review/lib/interfaces/Load';
import { Loads } from '@/pages/session-hardware-review/lib/loads';

// What something in the simulated session took at each reading, for as many readings as the
// simulation keeps, the newest last, and the most it ever took. Every history in a session
// is as long as the others, so the same place in each is the same moment: one that starts
// after some readings (before) opens with that many of nothing.
export class LoadHistory {
  // How many readings are kept: 10 minutes of them.
  static readonly KEPT = 300;

  private readonly loads: Load[];
  private highest = Loads.NOTHING;

  constructor(before = 0) {
    this.loads = Array.from({ length: before }, () => Loads.NOTHING);
  }

  record(load: Load) {
    this.loads.push(load);
    if (this.loads.length > LoadHistory.KEPT) this.loads.shift();
    this.highest = Loads.highest(this.highest, load);
  }

  now() {
    return this.loads.at(-1) ?? Loads.NOTHING;
  }

  peak() {
    return this.highest;
  }

  all(): readonly Load[] {
    return this.loads;
  }

  length() {
    return this.loads.length;
  }
}
