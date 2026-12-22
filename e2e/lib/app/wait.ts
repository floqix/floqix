import { setTimeout as sleep } from 'node:timers/promises';
import type { AppProcess } from './app-process/appProcess.ts';

// What a wait calls each time it checks (see Wait.until): it finds something once what
// the wait is for has come about, and nothing (undefined, false or null) until then.
export type Check<T> = () => Promise<T | undefined | false | null>;

// A wait for something to come about, such as an element to show on the page: it checks
// for it every so often until it's found, and gives up after a while, a minute unless
// it's given another, saying what it was waiting for, or at once if the app it's waiting
// on quits. A check that throws counts as nothing found yet, such as a refused connection
// while the app starts, and the last such error comes with the message when it gives up.
export class Wait {
  private static readonly LIMIT = 60_000;

  private readonly what: string;
  private readonly started = Date.now();
  private readonly deadline: number;
  private lastError: unknown;

  private constructor(what: string, limit: number) {
    this.what = what;
    this.deadline = this.started + limit;
  }

  // Calls check every interval ms until it finds something, and resolves with that. what
  // says what it waits for, as in "the page to stop changing", for the message when it
  // gives up, after limit ms, or as soon as app, the app it's waiting on, has quit.
  static async until<T>(what: string, check: Check<T>, { interval = 500, app, limit = Wait.LIMIT }: { interval?: number; app?: AppProcess; limit?: number } = {}) {
    const wait = new Wait(what, limit);
    while (wait.hasTimeLeft()) {
      // What it waits for would never come once the app has quit.
      app?.checkRunning(`while waiting for ${what}`);
      const found = await wait.lookWith(check);
      if (found) return wait.done(found);
      await sleep(interval);
    }
    throw wait.gaveUp();
  }

  private hasTimeLeft() {
    return Date.now() < this.deadline;
  }

  // What check finds, or nothing when it throws, or hasn't answered when the time is up.
  private async lookWith<T>(check: Check<T>) {
    try {
      // ref: false, so the timer, left running once check has answered, doesn't keep the
      // tests from ending.
      return await Promise.race([check(), sleep(this.deadline - Date.now(), undefined, { ref: false })]);
    } catch (error) {
      this.lastError = error;
      return undefined;
    }
  }

  // found, once the wait has said how long it took, when E2E_TRACE=1 asks, to find what
  // makes a test slow.
  private done<T>(found: T) {
    if (process.env.E2E_TRACE) console.log(`${Date.now() - this.started} ms waiting for ${this.what}`);
    return found;
  }

  // The error a wait that has given up fails with: what it waited for and how long, and
  // the last error its check threw.
  private gaveUp() {
    const reason = this.lastError instanceof Error ? ` The last error: ${this.lastError.message}` : '';
    return new Error(`Gave up waiting for ${this.what} after ${(this.deadline - this.started) / 1000} seconds.${reason}`);
  }
}
