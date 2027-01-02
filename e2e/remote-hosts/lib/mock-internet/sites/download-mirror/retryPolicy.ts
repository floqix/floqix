import timers from 'node:timers/promises';

// How often something that fails now and then, such as a download, is attempted before it's
// taken to have failed, and how long it waits before each attempt after the first.
export class RetryPolicy {
  private readonly waits: readonly number[];

  // waits are in milliseconds, one for each attempt after the first.
  constructor(waits: readonly number[]) {
    this.waits = waits;
  }

  // Calls attempt until it succeeds, and resolves with what it does then. When none does, it
  // fails as the last did.
  async run<T>(attempt: () => Promise<T>) {
    for (const wait of this.waits) {
      try {
        return await attempt();
      } catch {
        await timers.setTimeout(wait);
      }
    }
    return attempt();
  }
}
