// Runs in the main process (see the top of main.ts): what happens outside an app started
// with --mock-hosts, which reaches nothing outside itself (see MockHosts), such as the
// container's download coming, or you signing in on Claude's page (see OutsideEvent). Each
// happens by itself, after about as long as it would take. With --mock-hosts=<folder>, each
// happens once there's a file named after it in that folder, so that a test can hold the app
// at a moment to take its screenshot, and then have it go on. Until it happens, it fails
// instead while there's a file named after it with -failed at its end, such as
// downloaded-failed, which says why, in the words of the program that failed.
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';
import type { OutsideEvent } from './outside-event/outsideEvent.main.ts';

export class MockEvents {
  // How often it looks for an event's file, in ms.
  private static readonly LOOK_MS = 50;

  // The folder given, or '' when none is.
  private static readonly FOLDER = app.commandLine.getSwitchValue('mock-hosts');

  // Whether what happens waits for its file.
  static readonly HELD = MockEvents.FOLDER !== '';

  // Whether event has happened: once afterMs have passed since then, as Date.now() had it,
  // or once its file is there. It throws once the event has failed instead, with why.
  static hasHappened(event: OutsideEvent, then: number, afterMs: number) {
    if (!MockEvents.HELD) return Date.now() - then >= afterMs;
    if (fs.existsSync(path.join(MockEvents.FOLDER, event.name))) return true;
    const why = MockEvents.failureOf(event);
    if (why) throw new Error(why);
    return false;
  }

  // Resolves once event has happened: in afterMs, or once its file is there. It rejects once
  // the event has failed instead, with why.
  static async happens(event: OutsideEvent, afterMs: number) {
    const now = Date.now();
    while (!MockEvents.hasHappened(event, now, afterMs)) await sleep(MockEvents.LOOK_MS);
  }

  // Why event failed, once there's a file that says so.
  private static failureOf(event: OutsideEvent) {
    const file = path.join(MockEvents.FOLDER, `${event.name}-failed`);
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  }
}
