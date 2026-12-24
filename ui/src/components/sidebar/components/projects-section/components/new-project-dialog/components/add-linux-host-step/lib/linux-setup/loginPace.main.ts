// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: when Add a host's setup may try to log in to a host (see LinuxSetup). Until the
// app's command has run there, each login fails, and hosts block an address that fails too
// often: fail2ban, as it comes, for 10 minutes after the 5th failure within 10 minutes, and
// OpenSSH's own server for a while after a few in a row. So the app logs in when the command
// may have run: a few times in the first minute or so after the user copied it, at once when
// they come back to the app's window, and then as often as leaves it short of the 5th.
import type { CommandTiming, PairingRequest } from '../../../../../../../../../../lib/bridge.ts';

export class LoginPace {
  // How many failed logins a host may see within WINDOW_MS, and how many of those the app
  // makes by itself, which leaves one for when the user comes back to the window. The window
  // is a little longer than fail2ban's, as the host's clock counts from when the login ended.
  private static readonly MOST = 4;
  private static readonly MOST_BY_ITSELF = 3;
  private static readonly WINDOW_MS = 610_000;

  // How long after a login the next may come, in ms, whatever happens in the meantime:
  // OpenSSH's server counts a failure for 5 seconds.
  private static readonly GAP_MS = 7000;

  // When it logs in after the user copied the command, in ms after.
  private static readonly AFTER_COPY_MS = [10_000, 30_000, 70_000];

  // When each host saw a login fail, by its address and port, for as long as the app runs,
  // as a host counts them whichever setup made them.
  private static readonly failuresByHost = new Map<string, number[]>();

  private readonly failures: number[];
  // When it next logs in after the user copied the command, or undefined until they have.
  private afterCopy: number[] | undefined;
  // Whether it logs in as soon as it may, and whether the host accepts the app's key, so
  // that a login there is no failure.
  private atOnce = false;
  private accepted = false;
  private lastAt = Number.NEGATIVE_INFINITY;

  // The pace of logins to a host that saw some fail before, at the times in failures.
  constructor(failures: number[] = []) {
    this.failures = failures;
  }

  // The pace of logins to the host that request names, for a new setup of it.
  static of({ address, port }: PairingRequest) {
    const host = `${address} ${port}`;
    const failures = LoginPace.failuresByHost.get(host) ?? [];
    LoginPace.failuresByHost.set(host, failures);
    return new LoginPace(failures);
  }

  // The app's command may have run there: soon, as the user has just copied it, or by now.
  commandMayHaveRun(timing: CommandTiming) {
    if (timing === 'now') this.atOnce = true;
    else this.afterCopy = LoginPace.AFTER_COPY_MS.map((ms) => Date.now() + ms);
  }

  // Whether it's time to log in.
  isDue() {
    const now = Date.now();
    if (now - this.lastAt < LoginPace.GAP_MS) return false;
    if (this.accepted) return true;
    const failed = this.failures.filter((at) => now - at < LoginPace.WINDOW_MS).length;
    if (this.atOnce) return failed < LoginPace.MOST;
    if (!this.afterCopy || failed >= LoginPace.MOST_BY_ITSELF) return false;
    return this.afterCopy.length === 0 || this.afterCopy.some((at) => at <= now);
  }

  // The app logs in now.
  start() {
    const now = Date.now();
    this.lastAt = now;
    this.atOnce = false;
    this.afterCopy = this.afterCopy?.filter((at) => at > now);
  }

  // The host accepted the app's key.
  succeeded() {
    this.accepted = true;
  }

  // The host refused the login, or may have.
  failed() {
    this.accepted = false;
    this.failures.push(Date.now());
  }
}
