import { useEffect, useRef } from 'react';
import type { AppRelease, UpdateStatus } from '../bridge';
import { ChangeNotifier } from '../changeNotifier';
import { VersionNumbers } from '../versionNumbers';
import { DismissedUpdate } from './dismissedUpdate';

// What the app knows about its updates (status), left out until the main process first
// answers, and whether a look the component asked for is under way (checking).
type Known = { status?: UpdateStatus; checking: boolean };

// What the app knows about its updates, which the main process finds out on GitHub (see
// appUpdates.main.ts), for the update banner (UpdateBanner), Settings' Updates tab
// (UpdatesTab) and the button that takes the app to another version (UpdateButton), with
// what installs a version in place of the one running. One AppUpdates keeps it for one
// component, made for it by useAppUpdates.
export class AppUpdates {
  private known: Known = { checking: false };
  // The version the update banner stays closed for, if any, as it was when this was made
  // or last had it stay closed for one.
  private dismissed = DismissedUpdate.version();
  private readonly changes = new ChangeNotifier();

  // What the app knows about its updates, for the component that calls it, made once for
  // it, which draws the component again each time that changes: after each look the
  // main process makes, and as a look the component asked for (check) starts and ends.
  static useAppUpdates() {
    const made = useRef<AppUpdates>(null);
    made.current ??= new AppUpdates();
    const updates = made.current;
    ChangeNotifier.useChanges(updates.changes);
    useEffect(() => updates.watch(), [updates]);
    return updates;
  }

  // What the app knows about its updates, kept up to date after each look, or nothing
  // until the main process first answers.
  status() {
    return this.known.status;
  }

  // Whether a look this component asked for (check) is under way.
  isChecking() {
    return this.known.checking;
  }

  // Asks the main process to look now.
  async check() {
    this.change({ checking: true });
    try {
      this.change({ status: await window.updates.check() });
    } finally {
      this.change({ checking: false });
    }
  }

  // The version the update banner stays closed for, or nothing when it stays closed for
  // none (see DismissedUpdate).
  dismissedVersion() {
    return this.dismissed;
  }

  // Whether the update banner stays closed for release.
  isDismissed(release: AppRelease) {
    return DismissedUpdate.hides(release.version, this.dismissed);
  }

  // Has the update banner stay closed for version, even after the app restarts, until a
  // newer one is out.
  dismiss(version: string) {
    DismissedUpdate.remember(version);
    this.dismissed = DismissedUpdate.version();
    this.changes.notify();
  }

  // Whether Update and Go back install release in place of the version running, as this
  // copy installs a version itself and the release carries the update files that takes
  // (see UpdateInstaller). Otherwise they open its release on GitHub, to download it there.
  installsInPlace(release: AppRelease) {
    return Boolean(this.known.status?.installsItself && release.hasUpdateFiles);
  }

  // The version on its way to being installed, when it's release's version, or nothing.
  installOf(release: AppRelease) {
    const install = this.known.status?.install;
    return install && VersionNumbers.isSame(install.release.version, release.version) ? install : undefined;
  }

  // Starts installing release in place of the version running: the main process downloads
  // it, in place of any other version on its way.
  async install(release: AppRelease) {
    this.change({ status: await window.updates.install(release.version) });
  }

  // Quits the app, installs the version on its way and starts the app again, once that
  // version is ready.
  restart() {
    void window.updates.restart();
  }

  // Drops the version on its way: stops its download, or keeps it from installing as the
  // app quits.
  async cancel() {
    this.change({ status: await window.updates.cancel() });
  }

  // Asks the main process once, as it may have looked before the page came, then is told
  // after each look, until the function this gives is called.
  private watch() {
    let watching = true;
    void window.updates.status().then((now) => {
      if (watching) this.change({ status: now });
    });
    const stop = window.updates.onStatus((now) => this.change({ status: now }));
    return () => {
      watching = false;
      stop();
    };
  }

  private change(what: Partial<Known>) {
    this.known = { ...this.known, ...what };
    this.changes.notify();
  }
}
