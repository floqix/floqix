import type { TurnLine } from './TurnLine.ts';

// How a test starts the app (see App.start), beyond how every test starts it:
// - claude: a stand-in for claude, which calls no model (--mock-claude): true for the one
//   the app has, which reads notes.txt and sums it up for every message, or the turns it
//   answers with in its place, one for each message, the last again for every message
//   after (see Turn).
// - outputs: with turns, what each command Claude runs in the background in them has
//   printed, by its task's ID, for the app to read as it runs.
// - args: more of the app's command line, such as --mock-hosts.
// - release: the repository's latest release, as GitHub's API gives it, for the app's
//   look for a new version (see standIns.cts); without it, GitHub has none.
// - releases: the repository's releases, as GitHub's API lists them, for the recent
//   versions Settings lists; without them, GitHub has none.
export interface AppOptions {
  claude?: true | TurnLine[][];
  outputs?: Record<string, string>;
  args?: string[];
  release?: object;
  releases?: object[];
}
