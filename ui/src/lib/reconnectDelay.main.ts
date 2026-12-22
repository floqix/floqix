// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how long the app waits before it tries to reach a host again, after a try that
// failed or a connection that dropped (see HostConnection). A moment at first, then twice
// as long after each try that fails, up to a minute, so a host that's off isn't tried over
// and over, and a moment again once a try has worked.
export class ReconnectDelay {
  // The first wait, and the longest, in ms.
  private static readonly FIRST_MS = 2000;
  private static readonly LONGEST_MS = 60_000;

  private upcomingMs = ReconnectDelay.FIRST_MS;

  // How long to wait before the next try, which makes the wait after it longer.
  next() {
    const ms = this.upcomingMs;
    this.upcomingMs = Math.min(ms * 2, ReconnectDelay.LONGEST_MS);
    return ms;
  }

  // A try has worked, so the next wait is the first again.
  reset() {
    this.upcomingMs = ReconnectDelay.FIRST_MS;
  }
}
