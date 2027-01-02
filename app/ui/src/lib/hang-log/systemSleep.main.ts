// When the system last slept, for the hang log (see HangLog): the app stood still meanwhile, which
// is no hang.
import type { EventEmitter } from 'node:events';

export class SystemSleep {
  // When it was last suspended and when it resumed, performance.now() times: -Infinity when it
  // hasn't yet, and Infinity while it hasn't resumed.
  private suspendedAt = -Infinity;
  private resumedAt = -Infinity;

  // Has power, Electron's powerMonitor, tell it as the system is suspended and as it resumes.
  follow(power: EventEmitter) {
    power.on('suspend', () => {
      this.suspendedAt = performance.now();
      this.resumedAt = Infinity;
    });
    power.on('resume', () => {
      this.resumedAt = performance.now();
    });
  }

  // Whether the system slept between from and to, for some of that time at least.
  overlaps(from: number, to: number) {
    return this.suspendedAt < to && this.resumedAt > from;
  }
}
