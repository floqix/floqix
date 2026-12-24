// Runs in the main process (see the top of main.ts): what happens outside an app started
// with --mock-hosts, which reaches nothing outside itself (see PretendHosts), such as the
// container's download coming, or you signing in on Claude's page. Each happens by itself,
// after about as long as it would take. With --mock-hosts=<folder>, each happens once
// there's a file named after it in that folder, so that a test can hold the app at a
// moment to take its screenshot, and then have it go on.
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { app } from 'electron';

// What can happen: Docker starting on this computer (docker-running), the container's
// download coming (downloaded), the container starting on another computer
// (container-up), and you signing in on Claude's page (signed-in).
export type PretendEvent = 'docker-running' | 'downloaded' | 'container-up' | 'signed-in';

export class PretendEvents {
  // How often it looks for an event's file, in ms.
  private static readonly LOOK_MS = 50;

  // The folder given, or '' when none is.
  private static readonly FOLDER = app.commandLine.getSwitchValue('mock-hosts');

  // Whether what happens waits for its file.
  static readonly HELD = PretendEvents.FOLDER !== '';

  // Whether event has happened: once afterMs have passed since then, as Date.now() had it,
  // or once its file is there.
  static hasHappened(event: PretendEvent, then: number, afterMs: number) {
    if (!PretendEvents.HELD) return Date.now() - then >= afterMs;
    return fs.existsSync(path.join(PretendEvents.FOLDER, event));
  }

  // Resolves once event has happened: in afterMs, or once its file is there.
  static async happens(event: PretendEvent, afterMs: number) {
    const now = Date.now();
    while (!PretendEvents.hasHappened(event, now, afterMs)) await sleep(PretendEvents.LOOK_MS);
  }
}
