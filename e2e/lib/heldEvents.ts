import fs from 'node:fs';
import path from 'node:path';
import type { AppFolders } from './app-folders/appFolders.ts';

// Something that happens outside the app as it sets a host up or updates it, or as Claude is
// signed in there: Docker starting on the local machine, the container's download coming and
// the container starting; the app's command running on a remote host; Anthropic's installer
// being downloaded, Claude Code with it, and the claude command being set up; you signing in on
// Claude's page; and a host server installing its latest version, and starting again as that
// (see MockEvent in app/ui/src/lib/mockEvents.main.ts).
export type OutsideEvent =
  | 'docker-running'
  | 'downloaded'
  | 'started'
  | 'command-ran'
  | 'installer-downloaded'
  | 'claude-code-downloaded'
  | 'claude-code-set-up'
  | 'signed-in'
  | 'updated'
  | 'restarted';

// What happens outside an app started with mocks of hosts (--mock-hosts), for a test that
// checks what the app shows until it has: each of held is held back until the test has it
// happen, or fail, and the rest has happened from the start, so the app waits for nothing else.
export class HeldEvents {
  private static readonly ALL: readonly OutsideEvent[] = [
    'docker-running',
    'downloaded',
    'started',
    'command-ran',
    'installer-downloaded',
    'claude-code-downloaded',
    'claude-code-set-up',
    'signed-in',
    'updated',
    'restarted',
  ];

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

  // Has event fail each time the app waits for it from now on, though it may have happened
  // before, for the reason why, in the words of the program that failed, until the test has it
  // happen.
  fail(event: OutsideEvent, why: string) {
    this.folders.write(['events', `${event}-failed`], why);
    fs.rmSync(path.join(this.folders.folder('events'), event), { force: true });
  }
}
