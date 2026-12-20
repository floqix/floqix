import { setTimeout as sleep } from 'node:timers/promises';

// A limit on how long the tests wait for something that should come soon, such as the
// app quitting once its window has closed, so a test that would otherwise hang fails,
// saying what didn't come.
export class TimeLimit {
  // Resolves as promise does, or fails with message once ms have passed first.
  static async on<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
    // ref: false, so the timer, left running once promise has settled, doesn't keep the
    // tests from ending.
    const late = sleep(ms, undefined, { ref: false }).then(() => {
      throw new Error(message);
    });
    return Promise.race([promise, late]);
  }
}
