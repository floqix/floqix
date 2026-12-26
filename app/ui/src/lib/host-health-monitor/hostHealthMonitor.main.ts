// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how one host is, the local machine too: whether a session would work there. The
// host server there checks its host by itself (see HostHealth in app/host/src/hostHealth.ts),
// and this asks it over and over what it last found, for as long as the app is connected to
// it. When something there has just gone wrong, or been put right, it has the host check
// itself at once (checkNow).
//
// Whether the host answers at all is for the app to find out, as a host that's gone can't say
// so, nor why the app can't reach it (see HostConnection.whyOffline). Once nothing has come from
// it for a while, though it was asked (see unanswered), the connection may never bring anything
// again, so the app ends it and makes another. The sessions there run on meanwhile, and the app
// takes them up as it connects (see HostClaudeCli). On the local machine they would end with the
// connection, as the host server there does, so the app keeps it: the local machine is offline
// until its host server answers.
//
// The one thing a host can't find out by itself is that Anthropic refuses its sign-in, as claude
// there still says it's signed in. A chat finds out (signInRefused), and the host is unhealthy
// from then on, whatever its own checks say, until Claude answers in a chat there
// (signInWorks), or its sign-in there is found to work, as once you've signed in again (see
// ClaudeSignIn). The app remembers it when it's opened again too (see RefusedSignIns).
import type { HealthReport } from '../../../../host/src/interfaces/HealthReport.ts';
import type { HostHealth, HostHealthStatus } from '../bridge.ts';
import { ClaudeCommand } from '../claudeCommand.main.ts';
import type { HostConnection } from '../host-connection/hostConnection.main.ts';
import type { RefusedSignIns } from '../refusedSignIns.main.ts';

export class HostHealthMonitor {
  // How long after the host has said how it is it's asked again, in ms, and how long while its
  // checks haven't run yet, as just after the app has connected to it.
  private static readonly ASK_MS = 30_000;
  private static readonly AGAIN_MS = 1_000;

  // How long the host has to answer, in ms, and how many times in a row nothing at all may
  // come from it in that time before it counts as gone, so that a blip changes nothing.
  private static readonly ANSWER_MS = 10_000;
  private static readonly IN_A_ROW = 3;

  // How far apart two times of the same checks may come out, in ms, as the host says how long
  // ago they ran to the second, and its answer takes a while to come.
  private static readonly SAME_CHECKS_MS = 2_000;

  readonly connection: HostConnection;
  // The hosts where a chat was refused (see above), this one among them while it holds.
  private readonly refused: RefusedSignIns;
  private readonly onHealth: (health: HostHealth) => void;
  // What its checks found, as the host last said since the app connected to it, with when they
  // ran, as a Date.now() time, or undefined until it has.
  private found: (Pick<HealthReport, 'failed' | 'results'> & { checkedAt: number }) | undefined;
  // Whether its host server can't say, as one from before the health checks.
  private cantSay = false;
  // Whether the host is to check itself now, as soon as the app is connected to it (see
  // checkNow).
  private checkWanted = false;
  // The check it was last asked to run at once, while that's under way.
  private check: Promise<void> | undefined;
  // How many times in a row it was asked and nothing came from it.
  private silences = 0;
  // Asks it again, or notices that it hasn't answered.
  private timer: NodeJS.Timeout | undefined;
  // What onHealth was last told, as JSON.
  private told: string | undefined;
  private stopped = false;

  // Watches the host that connection, just made, is to reach, and keeps in refused whether
  // Claude's sign-in is refused there. onHealth is told how it is each time that changes.
  constructor(connection: HostConnection, refused: RefusedSignIns, onHealth: (health: HostHealth) => void) {
    this.connection = connection;
    this.refused = refused;
    this.onHealth = onHealth;
    connection.onStatus(() => this.connectionChanged());
    connection.onUnreached(() => this.tell());
  }

  // How the host is now.
  health(): HostHealth {
    const status = this.status();
    const answers = status === 'healthy' || status === 'unhealthy';
    return {
      status,
      failed: status === 'unhealthy' ? this.failures() : [],
      results: answers ? this.found?.results : undefined,
      checkedAt: answers ? this.found?.checkedAt : undefined,
      checking: this.isChecking(),
      signInRefused: this.isRefused(),
      whyOffline: status === 'offline' ? this.connection.whyOffline() : undefined,
    };
  }

  // Has the host check itself now, as something there has just gone wrong or been put right, or
  // you want to see how it is. While the app can't reach it, the app tries again at once, and
  // the host checks itself once the app has connected.
  checkNow() {
    this.checkWanted = true;
    this.connection.connect();
    this.checkIfWanted();
  }

  // A chat there was just refused: the account, or the credentials, that claude uses there
  // aren't accepted.
  signInRefused() {
    this.refused.add(this.connection.host.id);
    this.tell();
  }

  // Claude has just answered in a chat there, so a refusal from before no longer holds.
  signInWorks() {
    this.refused.remove(this.connection.host.id);
    this.tell();
  }

  // Watches the host no more, as when the app no longer has it.
  stop() {
    this.stopped = true;
    clearTimeout(this.timer);
  }

  private status(): HostHealthStatus {
    const status = this.connection.status();
    if (status !== 'connected') return status;
    if (this.isSilent()) return 'offline';
    if (this.failures().length > 0) return 'unhealthy';
    if (this.found) return 'healthy';
    return this.cantSay ? 'unknown' : 'connecting';
  }

  // The checks that fail there, with claude's among them when a chat was refused.
  private failures(): string[] {
    const failed = this.found?.failed ?? [];
    return this.isRefused() && !failed.includes('claude') ? [...failed, 'claude'] : failed;
  }

  // Whether Claude's sign-in there was refused in a chat, and hasn't worked since.
  private isRefused() {
    return this.refused.has(this.connection.host.id);
  }

  // Whether its checks run now, as far as the app knows: because it asked for that, or as the
  // first since the app connected to it haven't ended yet.
  private isChecking() {
    if (this.connection.status() !== 'connected' || this.isSilent()) return false;
    return this.check !== undefined || (!this.found && !this.cantSay);
  }

  private isSilent() {
    return this.silences >= HostHealthMonitor.IN_A_ROW;
  }

  // The app has connected to the host, or no longer is. What the host said on an earlier
  // connection may no longer hold, so it's asked anew on each.
  private connectionChanged() {
    if (this.stopped) return;
    clearTimeout(this.timer);
    this.found = undefined;
    this.check = undefined;
    this.cantSay = false;
    this.silences = 0;
    this.ask();
    this.checkIfWanted();
    this.tell();
  }

  // Has the host check itself, if that's wanted and the app is connected to it.
  private checkIfWanted() {
    if (!this.checkWanted || this.connection.status() !== 'connected') return;
    this.checkWanted = false;
    const check = this.request(true);
    this.check = check;
    this.tell();
    void check.then(() => {
      if (this.check !== check) return;
      this.check = undefined;
      this.tell();
    });
  }

  // Asks the host how it is, and again later, whether it answers or not, for as long as the
  // app is connected to it.
  private ask() {
    if (this.connection.status() !== 'connected') return;
    void this.request(false);
    this.timer = setTimeout(() => this.unanswered(), HostHealthMonitor.ANSWER_MS);
  }

  // Asks the host how it is, once it has checked itself again when it's to do so now, and takes
  // its answer. On the local machine, the app also says which claude it's to check, as it does
  // for each it has the host server run there.
  private async request(now: boolean) {
    const { connection } = this;
    try {
      const { report } = await connection.request('health', { ...(now ? { now } : {}), ...(connection.isLocal() ? { claude: ClaudeCommand.forHostServer() } : {}) });
      this.answered(report);
    } catch {
      // One that a dropped connection leaves unanswered is asked again on the next.
      if (connection.status() === 'connected') this.rejected();
    }
  }

  // The host has said what its checks found (report), or that they haven't run yet.
  private answered(report: HealthReport | undefined) {
    if (this.stopped) return;
    clearTimeout(this.timer);
    this.silences = 0;
    if (report) this.found = { failed: report.failed, results: report.results, checkedAt: this.whenChecked(report.secondsAgo) };
    this.timer = setTimeout(() => this.ask(), this.found ? HostHealthMonitor.ASK_MS : HostHealthMonitor.AGAIN_MS);
    this.tell();
  }

  // When the checks ran that the host says ended secondsAgo, as a Date.now() time: the time it
  // came to before, when they're the same ones, so that it doesn't change with each answer.
  private whenChecked(secondsAgo: number) {
    const at = Date.now() - secondsAgo * 1000;
    const before = this.found?.checkedAt;
    return before !== undefined && Math.abs(at - before) < HostHealthMonitor.SAME_CHECKS_MS ? before : at;
  }

  // Its host server can't say how the host is, so it isn't asked again on this connection.
  private rejected() {
    if (this.stopped) return;
    clearTimeout(this.timer);
    this.cantSay = true;
    this.tell();
  }

  // The host hasn't answered in time. Whatever else came from it meanwhile, such as what a
  // claude there printed, shows that it's there, busy as it may be. Once it counts as gone, the
  // app connects anew, but on the local machine, where its answer, if one comes after all, has
  // it asked again.
  private unanswered() {
    this.silences = this.connection.silentFor() < HostHealthMonitor.ANSWER_MS ? 0 : this.silences + 1;
    if (!this.isSilent()) {
      this.ask();
      return;
    }
    console.error(`Nothing comes from ${this.connection.host.name} any more.`);
    if (this.connection.isLocal()) this.tell();
    else this.connection.reconnect();
  }

  // Tells onHealth how the host is, when that has changed since it was last told.
  private tell() {
    if (this.stopped) return;
    const health = this.health();
    const now = JSON.stringify(health);
    if (now === this.told) return;
    this.told = now;
    this.onHealth(health);
  }
}
