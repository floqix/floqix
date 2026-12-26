import type { AppFolders } from './app-folders/appFolders.ts';

// Something that happens outside the app as it sets a host up or updates it, or as Claude is
// signed in there: Docker starting on the local machine, the container's download coming, the
// app's command running on a remote host, Claude Code being installed, you signing in on
// Claude's page, and a host server installing its latest version (see MockEvent in
// app/ui/src/lib/mockEvents.main.ts).
export type OutsideEvent = 'docker-running' | 'downloaded' | 'command-ran' | 'installed' | 'signed-in' | 'updated';

// What happens outside an app started with mocks of hosts (--mock-hosts), for a test that
// checks what the app shows until it has: each of held is held back until the test has it
// happen, and the rest has happened from the start, so the app waits for nothing else.
export class HeldEvents {
  private static readonly ALL: readonly OutsideEvent[] = ['docker-running', 'downloaded', 'command-ran', 'installed', 'signed-in', 'updated'];

  // The app's command line, to start it with these events (see AppOptions.args).
  readonly args: string[];

  // Where the app looks for a file named after each event that has happened.
  private readonly folders: AppFolders;

  constructor(folders: AppFolders, held: readonly OutsideEvent[]) {
    this.folders = folders;
    this.args = [`--mock-hosts=${folders.folder('events')}`];
    for (const event of HeldEvents.ALL) if (!held.includes(event)) this.happen(event);
  }

  // Has event happen, which the app sees a moment later.
  happen(event: OutsideEvent) {
    this.folders.write(['events', event], '');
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
