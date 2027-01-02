// Runs in the main process (see the top of main.ts): tells the mocks of hosts what happens
// outside an app started with --mock-hosts, which reaches nothing outside itself (see
// MockHosts), such as the container's download coming, or you signing in on Claude's page (see
// OutsideEvent). Each happens by itself, after about as long as it would take. With
// --mock-hosts=<folder>, each happens once there's a file named after it in that folder, so
// that a test can hold the app at a moment to take its screenshot, and then have it go on.
// Until it happens, it fails instead while there's a file named after it with -failed at its
// end, such as downloaded-failed, which says why, in the words of the program that failed.
// --mock-host-version=<version> says which version of the host server each host starts with.
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { AppFlags } from '../app-flags/appFlags.main.ts';
import type { OutsideEvent } from './outside-event/outsideEvent.main.ts';

export class MockHostsFeeder {
  // How often it looks for an event's file, in ms.
  private static readonly LOOK_MS = 50;

  // The folder given, or '' when none is.
  private static readonly FOLDER = AppFlags.MOCK_HOSTS.value();

  // The version of the host server that each host starts with, or '' for the latest.
  static readonly HOST_VERSION = AppFlags.MOCK_HOST_VERSION.value();

  // Whether what happens waits for its file.
  static readonly HELD = MockHostsFeeder.FOLDER !== '';

  // Whether event has happened: once afterMs have passed since then, as Date.now() had it,
  // or once its file is there. It throws once the event has failed instead, with why.
  static hasHappened(event: OutsideEvent, then: number, afterMs: number) {
    if (!MockHostsFeeder.HELD) return Date.now() - then >= afterMs;
    if (fs.existsSync(path.join(MockHostsFeeder.FOLDER, event.name))) return true;
    const why = MockHostsFeeder.failureOf(event);
    if (why) throw new Error(why);
    return false;
  }

  // Resolves once event has happened: in afterMs, or once its file is there. It rejects once
  // the event has failed instead, with why.
  static async waitFor(event: OutsideEvent, afterMs: number) {
    const now = Date.now();
    while (!MockHostsFeeder.hasHappened(event, now, afterMs)) await sleep(MockHostsFeeder.LOOK_MS);
  }

  // Why event failed, once there's a file that says so.
  private static failureOf(event: OutsideEvent) {
    const file = path.join(MockHostsFeeder.FOLDER, `${event.name}-failed`);
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  }
}
