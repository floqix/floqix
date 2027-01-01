// Runs in the main process (see appUpdates.main.ts): the app's releases, each read from what
// GitHub says of it, as the app shows it, and offered as an update when it's a version of the
// app other than the one running. It needs nothing from Electron, so its test runs in Node.
import type { AppRelease, AppUpdate } from '../../bridge.ts';
import { VersionNumbers } from '../../versionNumbers.ts';
import type { GitHubRelease } from './GitHubRelease.main.ts';
import { ReleaseNotes } from './releaseNotes.main.ts';

export class AppReleases {
  // The name of an update file, which a copy reads to install the release in place of the
  // one running, one for each system: latest.yml for Windows, latest-linux.yml for Linux
  // and latest-mac.yml for macOS (see release.yml, at the repository's root).
  private static readonly UPDATE_FILE = /^latest(-[\w-]+)?\.yml$/;

  // The version in release, the latest release as GitHub's REST API gives it, when it
  // isn't running, the version of the app running: as the user asked, an older version
  // is offered as a newer one is. Otherwise, or when release isn't one, nothing. A draft
  // or a pre-release is never offered, though GitHub's latest release is neither.
  static offeredUpdate(release: unknown, running: string) {
    const offered = AppReleases.of(release);
    if (!offered || VersionNumbers.isSame(offered.version, running)) return undefined;
    const update: AppUpdate = { ...offered, runningVersion: running };
    return update;
  }

  // release, a release as GitHub's REST API gives it, as the app shows it: its version,
  // such as 1.2.0 for the tag v1.2.0, what its notes say changed, its page on GitHub,
  // when it was published, or '' when GitHub doesn't say, and whether it carries update
  // files. Nothing when it's a draft or a pre-release, or no release of the app's: one
  // whose tag hasn't three numbers, or whose page isn't on GitHub. It's JSON from GitHub,
  // so each field is checked before it's used.
  static of(release: unknown) {
    if (typeof release !== 'object' || release === null) return undefined;
    const { tag_name: tag, html_url: url, published_at: publishedAt, body, draft, prerelease, assets } = release as GitHubRelease;
    if (typeof tag !== 'string' || typeof url !== 'string' || draft === true || prerelease === true) return undefined;
    if (!url.startsWith('https://github.com/')) return undefined;
    const version = VersionNumbers.plain(tag);
    if (!version) return undefined;
    const shown: AppRelease = {
      version,
      changes: typeof body === 'string' ? ReleaseNotes.changes(body) : [],
      url,
      publishedAt: typeof publishedAt === 'string' ? publishedAt : '',
      hasUpdateFiles: AppReleases.hasUpdateFiles(assets),
    };
    return shown;
  }

  // Whether assets, a release's files as GitHub's REST API lists them, has an update file.
  // As the release workflow adds every system's at once, one means the release has them
  // all. When assets isn't a list, it has none.
  private static hasUpdateFiles(assets: unknown): boolean {
    if (!Array.isArray(assets)) return false;
    return assets.some((asset: unknown) => {
      // It's JSON from GitHub, so the asset is read as an object whose name is checked.
      const name = typeof asset === 'object' && asset !== null ? (asset as GitHubRelease).name : undefined;
      return typeof name === 'string' && AppReleases.UPDATE_FILE.test(name);
    });
  }
}
