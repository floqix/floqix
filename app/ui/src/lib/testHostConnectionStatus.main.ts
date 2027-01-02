// For the tests of what the app says of a host it can't reach: what they give in place of the
// app's client of the host (see HostClient), which is asked only whether the app can reach it. It
// has the status it's made with, and dropped at offlineSince, as a Date.now() time, if it did.
import type { HostConnectionStatus } from './interfaces/HostConnectionStatus.main.ts';

export class TestHostConnectionStatus implements HostConnectionStatus {
  private readonly now: string;
  private readonly droppedAt?: number;

  constructor(status: string, offlineSince?: number) {
    this.now = status;
    this.droppedAt = offlineSince;
  }

  status() {
    return this.now;
  }

  offlineSince() {
    return this.droppedAt;
  }
}
