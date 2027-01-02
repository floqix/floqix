import type { TurnLine } from './TurnLine.ts';
import type { CommandOutputs } from './CommandOutputs.ts';

// How a test starts the app (see App.start), beyond how every test starts it:
// - claude: a mock claude, which calls no model (--mock-claude), that answers with these
//   turns, one for each message, the last again for every message after (see Turn).
// - summingClaude: the mock claude the app has in its place, which reads notes.txt and sums
//   it up for every message.
// - outputs: with turns, what each command Claude runs in the background in them has
//   printed, by its task's ID, for the app to read as it runs.
// - models: with turns, the models the mock claude offers, each as claude describes it when
//   the app asks, for the pickers under the text box to show from the start. Without them,
//   they show from a chat's first message on, once its claude says what it works with.
// - args: more of the app's command line, such as --mock-hosts.
// - release: the repository's latest release, as GitHub's API gives it, for the app's
//   look for a new version (see AppInternet); without it, GitHub has none.
// - releases: the repository's releases, as GitHub's API lists them, for the recent
//   versions Settings lists; without them, GitHub has none.
// - hostServer: the latest version of the host server, as floqix.com says it, for the app's
//   look for an update of its containers and SSH hosts; without it, floqix.com has none.
// - shown: shows the app's window, so it opens links, which a hidden one only logs. Its page
//   takes the window to have the focus, whichever has it (see App.start). Only for a test
//   that runs where nobody sees it, as those of remote hosts do, on GitHub's runners (see
//   ../../remote-hosts/CLAUDE.md).
// - path: the app's PATH, in place of the tests' own without claude, such as one where Docker
//   isn't installed.
// - framesPerSecond: how many frames the app draws a second, in place of 60, as on a machine
//   that's slow to draw (see "Writing a test" in ../../CLAUDE.md). Not for one whose window is
//   shown.
// - logsHangs: has the app log each time it hangs, as it does for a user (see
//   ../../../app/ui/src/lib/hang-log/CLAUDE.md). Without it, it logs none, as a busy machine would
//   add some of its own to the events that the Performance page lists.
export interface AppOptions {
  claude?: TurnLine[][];
  summingClaude?: boolean;
  outputs?: CommandOutputs;
  models?: object[];
  args?: string[];
  release?: object;
  releases?: object[];
  hostServer?: object;
  shown?: boolean;
  path?: string;
  framesPerSecond?: number;
  logsHangs?: boolean;
}
