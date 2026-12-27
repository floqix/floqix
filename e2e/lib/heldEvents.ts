import type { AppFolders } from './app-folders/appFolders.ts';
import { CommandRan } from './outside-events/commandRan.ts';
import { DockerRunning } from './outside-events/dockerRunning.ts';
import { Downloaded } from './outside-events/downloaded.ts';
import { Installed } from './outside-events/installed.ts';
import type { OutsideEvent } from './outside-events/outsideEvent.ts';
import { SignedIn } from './outside-events/signedIn.ts';
import { Updated } from './outside-events/updated.ts';

// What happens outside an app started with mocks of hosts (--mock-hosts), for a test that
// checks what the app shows until it has: each of held is held back until the test has it
// happen, and the rest has happened from the start, so the app waits for nothing else.
export class HeldEvents {
  private static readonly ALL: readonly OutsideEvent[] = [new DockerRunning(), new Downloaded(), new CommandRan(), new Installed(), new SignedIn(), new Updated()];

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

  // Has each install of Claude Code there fail, for the reason why, until it
  // happens (installed).
  failInstall(why: string) {
    this.folders.write(['events', 'installed-failed'], why);
  }

  // Has each update of a host server fail, for the reason why, until it happens (updated).
  failUpdate(why: string) {
    this.folders.write(['events', 'updated-failed'], why);
  }
}
