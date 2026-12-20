// The latest version of the app, when it isn't the one running, newer or older, as its
// release on GitHub shows it (see appUpdates.main.ts): its version, such as 1.2.0; the
// version running, such as 1.1.0; what changed, as the titles the release's notes list;
// the release's page; and when it was published, as an ISO date, or '' when GitHub
// doesn't say.
export interface AppUpdate {
  version: string;
  runningVersion: string;
  changes: string[];
  url: string;
  publishedAt: string;
}
