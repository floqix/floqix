// Runs in the main process (see appUpdates.main.ts): asks GitHub, through its REST API, for the
// releases of the app's repository.
import { net } from 'electron';

export class GitHubReleases {
  // The repository's latest release, and its releases, newest first, as many as GitHub
  // gives in one answer, through GitHub's REST API.
  private static readonly LATEST = 'https://api.github.com/repos/floqix/floqix/releases/latest';
  private static readonly RELEASES = 'https://api.github.com/repos/floqix/floqix/releases?per_page=30';

  // The repository's latest release as GitHub gives it, or a rejection when GitHub doesn't
  // answer as it should.
  static latest(): Promise<unknown> {
    return GitHubReleases.fetchJson(GitHubReleases.LATEST);
  }

  // The repository's releases as GitHub lists them, or undefined when GitHub doesn't
  // answer as it should, so a look still finds the latest release.
  static async list(): Promise<unknown> {
    try {
      return await GitHubReleases.fetchJson(GitHubReleases.RELEASES);
    } catch {
      return undefined;
    }
  }

  // GitHub's answer at url, as JSON, or an error when it doesn't answer as it should.
  // net.fetch goes through Chromium's network stack, so it follows the system's proxy
  // settings.
  private static async fetchJson(url: string): Promise<unknown> {
    const response = await net.fetch(url, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    return response.json();
  }
}
