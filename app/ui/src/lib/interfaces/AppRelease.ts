// A release of the app, as its page on GitHub shows it (see appUpdates.main.ts): its
// version, such as 1.2.0; what changed, as the titles the release's notes list; the
// release's page; when it was published, as an ISO date, or '' when GitHub doesn't say;
// and whether it carries the update files that a copy reads to install it in place of the
// one running, such as latest.yml, as the releases the release workflow has made since
// they were added do (see UpdateInstaller).
export interface AppRelease {
  version: string;
  changes: string[];
  url: string;
  publishedAt: string;
  hasUpdateFiles: boolean;
}
