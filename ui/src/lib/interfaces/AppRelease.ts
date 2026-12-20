// A release of the app, as its page on GitHub shows it (see appUpdates.main.ts): its
// version, such as 1.2.0; what changed, as the titles the release's notes list; the
// release's page; and when it was published, as an ISO date, or '' when GitHub doesn't
// say.
export interface AppRelease {
  version: string;
  changes: string[];
  url: string;
  publishedAt: string;
}
