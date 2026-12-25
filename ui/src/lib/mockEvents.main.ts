// Runs in the main process (see the top of main.ts): what happens outside an app started
// with --mock-hosts, which reaches nothing outside itself (see MockHosts), such as the
// container's download coming, or you signing in on Claude's page. Each happens by itself,
// after about as long as it would take. With --mock-hosts=<folder>, each happens once
// there's a file named after it in that folder, so that a test can hold the app at a
// moment to take its screenshot, and then have it go on. The install of Claude Code fails
// instead while there's a file named installed-failed, which says why.
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';

// What can happen: Docker starting on the local machine (docker-running), the container's
// download coming (downloaded), the container starting on a remote host (container-up), the
// app's command running on a Linux host (command-ran), Claude Code being installed in the
// container (installed), and you signing in on Claude's page (signed-in).
export type MockEvent = 'docker-running' | 'downloaded' | 'container-up' | 'command-ran' | 'installed' | 'signed-in';

export class MockEvents {
  // How often it looks for an event's file, in ms.
  private static readonly LOOK_MS = 50;

  // The folder given, or '' when none is.
  private static readonly FOLDER = app.commandLine.getSwitchValue('mock-hosts');

  // Whether what happens waits for its file.
  static readonly HELD = MockEvents.FOLDER !== '';

  // Whether event has happened: once afterMs have passed since then, as Date.now() had it,
  // or once its file is there.
  static hasHappened(event: MockEvent, then: number, afterMs: number) {
    if (!MockEvents.HELD) return Date.now() - then >= afterMs;
    return fs.existsSync(path.join(MockEvents.FOLDER, event));
  }

  // Resolves once event has happened: in afterMs, or once its file is there. Until then, a
  // file that says why the event failed, named after it with -failed at its end, has it
  // reject with that.
  static async happens(event: MockEvent, afterMs: number) {
    const now = Date.now();
    while (!MockEvents.hasHappened(event, now, afterMs)) {
      const why = MockEvents.failureOf(event);
      if (why) throw new Error(why);
      await sleep(MockEvents.LOOK_MS);
    }
  }

  // Why event failed, once there's a file that says so.
  private static failureOf(event: MockEvent) {
    const file = path.join(MockEvents.FOLDER, `${event}-failed`);
    return MockEvents.HELD && fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  }
}
