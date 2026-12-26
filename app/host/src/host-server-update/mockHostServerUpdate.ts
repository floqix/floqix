// A mock of the host server's update of itself for the tests, which downloads and installs
// nothing: each install comes to what the test has it come to, once the test lets it.
import { HostServerUpdate } from './hostServerUpdate.ts';

export class MockHostServerUpdate extends HostServerUpdate {
  // Why an install from now on fails, or null for one that works.
  failure: Error | null = null;
  // What an install that starts from now on waits for before it's done, for a test of what comes
  // while it's under way.
  finish: Promise<void> = Promise.resolve();
  // How many installs have started, and how many times it has been told to restart the server.
  installs = 0;
  restarts = 0;

  private readonly version: string;

  // For which version is the latest.
  constructor(version: string) {
    super();
    this.version = version;
  }

  protected async installLatest() {
    const { failure, finish } = this;
    this.installs += 1;
    await finish;
    if (failure) throw failure;
    return this.version;
  }

  restart() {
    this.restarts += 1;
  }
}
