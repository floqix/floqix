import type { DemoRelease } from './DemoRelease';

// The releases the review's demos move between, newest first: 1.4.1, the fix, which the
// withdrawn release's demo publishes once you've gone back; 1.4.0, a pretend release with
// a bug, which each demo's pretend app runs as it starts; and 1.3.0 and 1.2.0, the real
// releases before it, with the days they came out and a few of the changes their notes
// list. The versions before 1.2.0 were called Agentic IDE and kept their sessions in a
// folder of that name, which 1.2.0 moved, and the Windows installer was signed from 1.2.0
// on, so going back to one of them would find no sessions, and Smart App Control would
// block its installer: the demos stop at 1.2.0.
export class DemoReleases {
  static readonly FIX: DemoRelease = {
    version: '1.4.1',
    publishedAt: '2027-01-08',
    changes: ['Keep the messages queued in a chat when the app restarts'],
  };

  static readonly BROKEN: DemoRelease = {
    version: '1.4.0',
    publishedAt: '2027-01-06',
    changes: [
      "Keep each chat's queued messages in a file of their own",
      'Show how many messages wait in each queue',
      'Copy a reply as Markdown from its menu',
    ],
  };

  static readonly BEFORE: DemoRelease = {
    version: '1.3.0',
    publishedAt: '2026-12-20',
    changes: [
      'Keep a session at work while a command runs in the background',
      'Show the commands Claude runs in the background',
      'Give every session the skills that come with the app',
      'Set a host up with one short command, the same on every system',
    ],
  };

  static readonly EARLIER: DemoRelease = {
    version: '1.2.0',
    publishedAt: '2026-12-19',
    changes: [
      'Rename the app from Agentic IDE to Floqix',
      "Give Claude the skills installed in a chat's session",
      'Send the whole queue at once when you stop Claude',
      'Add a Settings page with an Updates tab',
    ],
  };

  // What 1.4.0's notes on GitHub say went wrong in it, once its maintainers have marked
  // it a pre-release, making 1.3.0 the latest release again.
  static readonly PROBLEM = 'A chat can lose the messages queued in it when the app restarts. 1.4.1 will fix it.';

  static readonly ALL: DemoRelease[] = [DemoReleases.FIX, DemoReleases.BROKEN, DemoReleases.BEFORE, DemoReleases.EARLIER];

  // The release with version, which the demos only ask for among these.
  static find(version: string): DemoRelease {
    const release = DemoReleases.ALL.find((each) => each.version === version);
    if (!release) throw new Error(`The demos have no release ${version}.`);
    return release;
  }

  // The day release came out, such as "20 December 2026", written as the app writes it
  // (see UpdatesTab).
  static cameOut(release: DemoRelease): string {
    return new Date(`${release.publishedAt}T12:00:00`).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  // Whether version, such as 1.4.0, is newer than other, such as 1.3.0: a higher first
  // number, or the same and a higher second, or both the same and a higher third.
  static isNewer(version: string, other: string): boolean {
    const mine = version.split('.').map(Number);
    const theirs = other.split('.').map(Number);
    const differsAt = mine.findIndex((number, index) => number !== theirs[index]);
    return differsAt !== -1 && mine[differsAt] > theirs[differsAt];
  }
}
