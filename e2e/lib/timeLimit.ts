import { setTimeout as sleep } from 'node:timers/promises';

// A limit on how long the tests wait for something that should come soon, such as the
// app quitting once its window has closed, so a test that would otherwise hang fails,
// saying what didn't come.
export class TimeLimit {
  // Resolves as promise does, or fails with message once ms have passed first.
  static async on<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
    const settled = new AbortController();
    // ref: false, so the timer doesn't keep the tests from ending, and stopped once promise
    // has settled.
    const late = sleep(ms, undefined, { ref: false, signal: settled.signal }).then(() => {
      throw new Error(message);
    });
    try {
      return await Promise.race([promise, late]);
    } finally {
      settled.abort();
    }
  }
}
