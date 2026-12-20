import { useEffect, useRef, useSyncExternalStore } from 'react';
import { DemoReleases } from './demoReleases';

// Where a demo's pretend app starts: the version it runs, the version you had before it,
// or null for none, and GitHub's latest release.
type Start = { running: string; before: string | null; latest: string };

// What the pretend app knows and is doing (see GoBackSimulation): where it started, as
// it has changed since; the version you went back from (skipped), or null; the version
// it's closing to open on (switchingTo), or null; and whether a look for updates you
// asked for is under way (checking).
type PretendApp = Start & { skipped: string | null; switchingTo: string | null; checking: boolean };

// A pretend copy of Floqix for one of the review's demos, which goes back to an earlier
// version and forward again without downloading or installing anything: each switch only
// waits, as the app would between closing and opening on the other version. Going back
// skips the version you left, which the banner then offers only once a newer one is out,
// as the banner's ✕ does now (see DismissedUpdate). Each demo makes its own with
// useGoBackSimulation, from one of the starting points here, which startOver brings back.
export class GoBackSimulation {
  // 1.4.0, the release with the bug, just updated to from 1.3.0, and GitHub's latest.
  static readonly UPDATED: Start = { running: '1.4.0', before: '1.3.0', latest: '1.4.0' };

  // The same, once 1.4.0's maintainers have marked it a pre-release, making 1.3.0
  // GitHub's latest release again.
  static readonly WITHDRAWN: Start = { running: '1.4.0', before: '1.3.0', latest: '1.3.0' };

  // How long a switch to another version takes here, and a look for updates, in ms.
  private static readonly SWITCH_MS = 1800;
  private static readonly CHECK_MS = 900;

  private readonly start: Start;
  private app: PretendApp;
  private readonly listeners = new Set<() => void>();
  private timer: number | undefined;

  constructor(start: Start) {
    this.start = start;
    this.app = GoBackSimulation.startingFrom(start);
  }

  // The pretend app for the component that calls it, made once for it from start, which
  // draws the component again each time the app changes, and stops waiting once the
  // component goes.
  static useGoBackSimulation(start: Start) {
    const made = useRef<GoBackSimulation | null>(null);
    made.current ??= new GoBackSimulation(start);
    const simulation = made.current;
    useSyncExternalStore(simulation.subscribe, simulation.snapshot);
    useEffect(() => () => simulation.stopWaiting(), [simulation]);
    return simulation;
  }

  // The version the app runs.
  running() {
    return this.app.running;
  }

  // The version you had before the one running, which Go back goes back to, or null when
  // there's none, as once you've gone back.
  before() {
    return this.app.before;
  }

  // GitHub's latest release.
  latest() {
    return this.app.latest;
  }

  // Whether GitHub's latest release is newer than the version running.
  hasUpdate() {
    return DemoReleases.isNewer(this.app.latest, this.app.running);
  }

  // Whether GitHub's latest release is older than the version running, as once its
  // maintainers make an earlier release the latest again.
  isWithdrawn() {
    return DemoReleases.isNewer(this.app.running, this.app.latest);
  }

  // Whether you went back from GitHub's latest release, or from a newer one, which the
  // banner then doesn't offer.
  hasSkippedLatest() {
    const { skipped, latest } = this.app;
    return skipped !== null && !DemoReleases.isNewer(latest, skipped);
  }

  // Whether version is the one you went back from.
  isSkipped(version: string) {
    return this.app.skipped === version;
  }

  // Whether a look for updates you asked for is under way.
  isChecking() {
    return this.app.checking;
  }

  // What the window says while the app closes and opens on another version, or null
  // while it runs.
  switchMessage() {
    const { switchingTo, running } = this.app;
    if (!switchingTo) return null;
    return DemoReleases.isNewer(running, switchingTo) ? `Going back to Floqix ${switchingTo}` : `Updating to Floqix ${switchingTo}`;
  }

  // Goes back to version, older than the one running: the app closes and opens on it,
  // and skips the version it ran (see above).
  goBack(version: string) {
    this.switchTo(version, { skipped: this.app.running, before: null });
  }

  // Updates to version, newer than the one running, GitHub's latest release unless
  // given: the app closes and opens on it, and the version you went back from is offered
  // again once this one is as new.
  update(version = this.app.latest) {
    const { skipped, running } = this.app;
    const stillSkipped = skipped !== null && DemoReleases.isNewer(skipped, version) ? skipped : null;
    this.switchTo(version, { skipped: stillSkipped, before: running });
  }

  // Publishes version as GitHub's latest release, as its maintainers would a fix.
  publish(version: string) {
    this.change({ latest: version });
  }

  // Pretends to look on GitHub for updates, which finds what it found before.
  check() {
    this.change({ checking: true });
    this.waitThen(GoBackSimulation.CHECK_MS, () => this.change({ checking: false }));
  }

  // Takes the app back to where the demo started.
  startOver() {
    this.stopWaiting();
    this.change(GoBackSimulation.startingFrom(this.start));
  }

  // Closes the app and, once the switch has taken its time, opens it on version, with
  // what changes as it does (after).
  private switchTo(version: string, after: Pick<PretendApp, 'skipped' | 'before'>) {
    this.change({ switchingTo: version, checking: false });
    this.waitThen(GoBackSimulation.SWITCH_MS, () => this.change({ ...after, running: version, switchingTo: null }));
  }

  // Calls then after ms, in place of anything else it was waiting to do.
  private waitThen(ms: number, then: () => void) {
    this.stopWaiting();
    this.timer = window.setTimeout(then, ms);
  }

  private stopWaiting() {
    window.clearTimeout(this.timer);
  }

  private static startingFrom(start: Start): PretendApp {
    return { ...start, skipped: null, switchingTo: null, checking: false };
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.app;

  private change(what: Partial<PretendApp>) {
    this.app = { ...this.app, ...what };
    for (const listener of this.listeners) listener();
  }
}
