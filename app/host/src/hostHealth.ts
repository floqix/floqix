// How this host is: whether a session would work here, as the host server finds out by itself.
// It runs the health checks (see HealthChecks) in rounds, for as long as an app that has asked
// is connected, and keeps what they found, so that it answers at once whatever the checks are
// doing. An app that gets no answer then knows that the server itself hangs, or is gone.
//
// A round that fails is tried again soon, and a failure counts only after three rounds in a
// row, so that a blip changes nothing. One that an app asks for (checkNow), as something there
// has just gone wrong or been put right, counts by itself. A round that passes always counts.
import { ProcessEventLostEvent } from './bus-events/processEventLostEvent.ts';
import { EventBus } from './event-bus/eventBus.ts';
import type { HealthChecks } from './health-checks/healthChecks.ts';
import type { ClaudeProgram } from './interfaces/ClaudeProgram.ts';
import type { HealthCheckNames } from './interfaces/HealthCheckNames.ts';
import type { HealthReport } from './interfaces/HealthReport.ts';
import type { HealthCheckResult } from './protocol.ts';

export class HostHealth {
  // How long after a round the next one starts, in ms: when all is well, when a round has
  // failed that doesn't count yet, and while the host is unhealthy.
  private static readonly ROUND_MS = 5 * 60_000;
  private static readonly AGAIN_MS = 5_000;
  private static readonly UNHEALTHY_MS = 60_000;

  // How many rounds in a row have to fail before a failure counts.
  private static readonly IN_A_ROW = 3;

  // How often at most it checks again for itself (see recheck), in ms.
  private static readonly RECHECK_MS = 60_000;

  // The name that every app knows each check by (see HealthCheckName).
  private static readonly NAMES: HealthCheckNames = {
    'claude-code': 'claude',
    'sign-in': 'claude',
    api: 'claude',
    disk: 'disk',
    memory: 'memory',
    process: 'process',
  };

  private readonly checks: HealthChecks;
  private readonly log: (message: string) => void;
  // Those that have asked, such as an app's connection, and haven't left yet.
  private readonly askers = new Set<object>();
  // The claude to check, where the app gives it, as it last did.
  private claude: ClaudeProgram | undefined;
  // Whether a round runs now, and otherwise, what starts the next one.
  private running = false;
  private timer: NodeJS.Timeout | undefined;
  // Those who wait for a round that hasn't started yet, whose result counts by itself.
  private waiting: PromiseWithResolvers<void> | undefined;
  // How many rounds have failed since the last one that passed.
  private failures = 0;
  // What the last round that counted found, and when, in ms since 1970.
  private found: { results: HealthCheckResult[]; at: number } | undefined;
  // When it last checked again for itself, in ms since 1970.
  private recheckedAt = 0;

  // The health of the host that checks tries, which hears on eventBus what has gone wrong there
  // that an app can't see, and tells log what fails.
  constructor(checks: HealthChecks, eventBus = new EventBus(), log: (message: string) => void = () => {}) {
    this.checks = checks;
    this.log = log;
    eventBus.subscribe(ProcessEventLostEvent, () => this.recheck());
  }

  // What the checks last found, or undefined while they have found nothing since the first of
  // those that ask came. The checks start as asker first asks, and go on until it and every
  // other has left (see leave). On the local machine, the app gives the claude to check.
  report(asker: object, claude?: ClaudeProgram): HealthReport | undefined {
    this.admit(asker, claude);
    if (!this.running && !this.timer) void this.run();
    return this.latest();
  }

  // The same, once the checks have run again. A round that runs already started before
  // whatever this is asked for, so this waits for one that starts after it.
  async checkNow(asker: object, claude?: ClaudeProgram) {
    this.admit(asker, claude);
    await this.nextRound();
    return this.latest();
  }

  // asker asks no more, as when its connection has closed. Once the last one has left, the
  // checks stop, as no one would read what they find.
  leave(asker: object) {
    this.askers.delete(asker);
    if (this.askers.size === 0) this.stopTimer();
  }

  // Takes asker in, with the claude it gives. What was found before the first one came may no
  // longer hold, so it's forgotten.
  private admit(asker: object, claude?: ClaudeProgram) {
    this.claude = claude;
    if (this.askers.size === 0) {
      this.found = undefined;
      this.failures = 0;
    }
    this.askers.add(asker);
  }

  private latest(): HealthReport | undefined {
    if (!this.found) return undefined;
    const { results, at } = this.found;
    const failed = new Set(HostHealth.failedOf(results).map(({ check }) => HostHealth.NAMES[check]));
    return { failed: [...failed], secondsAgo: Math.max(0, Math.round((Date.now() - at) / 1000)), results };
  }

  // Has the checks run again as an event of a process is lost, which an app can't see. That can
  // happen many times a second, so it does so once a minute at most.
  private recheck() {
    if (this.askers.size === 0 || Date.now() - this.recheckedAt < HostHealth.RECHECK_MS) return;
    this.recheckedAt = Date.now();
    void this.nextRound();
  }

  // Resolves once a round has run that hadn't started yet, which counts by itself: one for all
  // who wait for it.
  private nextRound() {
    this.waiting ??= Promise.withResolvers<void>();
    const { promise } = this.waiting;
    if (!this.running) void this.run();
    return promise;
  }

  // Runs a round now, for those who wait for one, if any, and then has the next one follow.
  private async run() {
    this.stopTimer();
    this.running = true;
    const waited = this.waiting;
    this.waiting = undefined;
    this.take(await this.checks.run(this.claude), waited !== undefined);
    this.running = false;
    waited?.resolve();
    if (this.waiting) void this.run();
    else if (this.askers.size > 0) this.timer = setTimeout(() => void this.run(), this.untilNext());
  }

  private stopTimer() {
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  // Takes what a round found, and keeps it if it counts: when it found nothing wrong, when it
  // counts by itself (alone), when the host is unhealthy already, or when enough before it
  // failed too.
  private take(results: HealthCheckResult[], alone: boolean) {
    this.failures = HostHealth.failedOf(results).length === 0 ? 0 : this.failures + 1;
    const counts = this.failures === 0 || alone || this.isUnhealthy() || this.failures >= HostHealth.IN_A_ROW;
    if (!counts) return;
    this.logChange(results);
    this.found = { results, at: Date.now() };
  }

  private isUnhealthy() {
    return this.found !== undefined && HostHealth.failedOf(this.found.results).length > 0;
  }

  // Those of results that found a problem.
  private static failedOf(results: HealthCheckResult[]) {
    return results.filter(({ problem }) => problem !== undefined);
  }

  // How long until the next round, in ms.
  private untilNext() {
    if (this.isUnhealthy()) return HostHealth.UNHEALTHY_MS;
    return this.failures > 0 ? HostHealth.AGAIN_MS : HostHealth.ROUND_MS;
  }

  // Logs how the problems in results, which were just found, differ from those found before: each
  // that's new, with why, or that there are none any more.
  private logChange(results: HealthCheckResult[]) {
    const before = HostHealth.failedOf(this.found?.results ?? []);
    const failed = HostHealth.failedOf(results);
    const added = failed.filter(({ check, why }) => !before.some((each) => each.check === check && each.why === why));
    for (const { check, why } of added) this.log(`the health check ${check} failed: ${why}`);
    if (before.length > 0 && failed.length === 0) this.log('every health check passes again');
  }
}
