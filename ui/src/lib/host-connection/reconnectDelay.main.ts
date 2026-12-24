// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how long the app waits before it tries to reach a host again, after an
// attempt that failed or a connection that dropped (see HostConnection). It backs off
// exponentially: a moment at first, then twice as long after each attempt that fails, up
// to a minute, so a host that's off isn't tried over and over, and a moment again once an
// attempt has succeeded.
export class ReconnectDelay {
  // The first wait, and the longest, in ms.
  private static readonly FIRST_MS = 2000;
  private static readonly LONGEST_MS = 60_000;

  private upcomingMs = ReconnectDelay.FIRST_MS;

  // How long to wait before the next attempt, which makes the wait after it longer.
  next() {
    const ms = this.upcomingMs;
    this.upcomingMs = Math.min(ms * 2, ReconnectDelay.LONGEST_MS);
    return ms;
  }

  // An attempt has succeeded, so the next wait is the first again.
  reset() {
    this.upcomingMs = ReconnectDelay.FIRST_MS;
  }
}
