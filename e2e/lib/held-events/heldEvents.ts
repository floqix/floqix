import fs from 'node:fs';
import path from 'node:path';
import type { AppFolders } from '../app-folders/appFolders.ts';
import { ClaudeCodeDownloaded } from './outside-events/claudeCodeDownloaded.ts';
import { ClaudeCodeSetUp } from './outside-events/claudeCodeSetUp.ts';
import { CommandRan } from './outside-events/commandRan.ts';
import { DockerRunning } from './outside-events/dockerRunning.ts';
import { Downloaded } from './outside-events/downloaded.ts';
import { InstallerDownloaded } from './outside-events/installerDownloaded.ts';
import type { OutsideEvent } from './outside-events/outsideEvent.ts';
import { Restarted } from './outside-events/restarted.ts';
import { SignedIn } from './outside-events/signedIn.ts';
import { Started } from './outside-events/started.ts';
import { Updated } from './outside-events/updated.ts';

// What happens outside an app started with mocks of hosts (--mock-hosts), for a test that
// checks what the app shows until it has: each of held is held back until the test has it
// happen, or fail, and the rest has happened from the start, so the app waits for nothing else.
export class HeldEvents {
  private static readonly ALL: readonly OutsideEvent[] = [
    new DockerRunning(),
    new Downloaded(),
    new Started(),
    new CommandRan(),
    new InstallerDownloaded(),
    new ClaudeCodeDownloaded(),
    new ClaudeCodeSetUp(),
    new SignedIn(),
    new Updated(),
    new Restarted(),
  ];

  // The app's command line, to start it with these events (see AppOptions.args).
  readonly args: string[];

  // Where the app looks for a file named after each event that has happened.
  private readonly folders: AppFolders;

  constructor(folders: AppFolders, held: readonly OutsideEvent[]) {
    this.folders = folders;
    this.args = [`--mock-hosts=${folders.folder('events')}`];
    for (const event of HeldEvents.ALL) if (!held.some(({ name }) => name === event.name)) this.happen(event);
  }

  // Has event happen, which the app sees a moment later.
  happen(event: OutsideEvent) {
    this.folders.write(['events', event.name], '');
  }

  // Has event fail each time the app waits for it from now on, though it may have happened
  // before, for the reason why, in the words of the program that failed, until the test has it
  // happen.
  fail(event: OutsideEvent, why: string) {
    this.folders.write(['events', `${event.name}-failed`], why);
    fs.rmSync(path.join(this.folders.folder('events'), event.name), { force: true });
  }
}
