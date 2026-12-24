// The clock of a test of a container's setup (LocalSetup, RemoteSetup), which stands still
// until the test moves it on, so that a wait of minutes takes no time at all.
import type { TestContext } from 'node:test';

export class SetupTestClock {
  // How far it moves at once, in ms, unless the test says: less than any wait, so what one
  // wait leads to starts its own before the clock moves past it.
  private static readonly STEP_MS = 50;

  private readonly t: TestContext;

  // Stops the clock for the test t, which has it back as it ends.
  constructor(t: TestContext) {
    this.t = t;
    t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  }

  // Moves the clock on by ms, letting whatever waited for it go on, stepMs at a time, which
  // a test of a long time may make longer, as every step takes a moment to run.
  async pass(ms: number, stepMs = SetupTestClock.STEP_MS) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      this.t.mock.timers.tick(Math.min(stepMs, end - Date.now()));
      await SetupTestClock.settle();
    }
  }

  // Lets whatever can go on now, without the clock moving, do so.
  static async settle() {
    for (const _turn of Array.from({ length: 5 })) await new Promise((resolve) => setImmediate(resolve));
  }
}
