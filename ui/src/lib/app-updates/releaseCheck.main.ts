// Runs in the main process (see appUpdates.main.ts): what a release on GitHub is, as the
// app shows it, whether it's a version of the app other than the one running, and what
// it says changed. It needs nothing from Electron, so its test runs in Node.
import type { AppRelease, AppUpdate } from '../bridge.ts';
import { VersionNumbers } from '../versionNumbers.ts';

export class ReleaseCheck {
  // A line of a list in Markdown, such as "* Fix the sidebar", and the end that GitHub's
  // notes give each pull request, " by @someone in https://github.com/…/pull/12".
  private static readonly LIST_LINE = /^\s*[*-]\s+(.+)$/;
  private static readonly PULL_REQUEST_END = /\s+by\s+@[\w-]+\s+in\s+https?:\/\/\S+$/;

  // The section of GitHub's notes that welcomes new contributors, which says nothing about
  // what changed.
  private static readonly NEW_CONTRIBUTORS = /^#+\s*new contributors/i;

  // The name of an update file, which a copy reads to install the release in place of the
  // one running, one for each system: latest.yml for Windows, latest-linux.yml for Linux
  // and latest-mac.yml for macOS (see release.yml, at the repository's root).
  private static readonly UPDATE_FILE = /^latest(-[\w-]+)?\.yml$/;

  // The version in release, the latest release as GitHub's REST API gives it, when it
  // isn't running, the version of the app running: as the user asked, an older version
  // is offered as a newer one is. Otherwise, or when release isn't one, null. A draft or
  // a pre-release is never offered, though GitHub's latest release is neither.
  static offeredUpdate(release: unknown, running: string): AppUpdate | null {
    const offered = ReleaseCheck.release(release);
    if (!offered || VersionNumbers.isSame(offered.version, running)) return null;
    return { ...offered, runningVersion: running };
  }

  // release, a release as GitHub's REST API gives it, as the app shows it: its version,
  // such as 1.2.0 for the tag v1.2.0, what its notes say changed, its page on GitHub,
  // when it was published, or '' when GitHub doesn't say, and whether it carries update
  // files. null when it's a draft or a pre-release, or no release of the app's: one whose
  // tag hasn't three numbers, or whose page isn't on GitHub. It's JSON from GitHub, so
  // each field is checked before it's used.
  static release(release: unknown): AppRelease | null {
    if (typeof release !== 'object' || release === null) return null;
    const { tag_name: tag, html_url: url, published_at: publishedAt, body, draft, prerelease, assets } = release as Record<
      string,
      unknown
    >;
    if (typeof tag !== 'string' || typeof url !== 'string' || draft === true || prerelease === true) return null;
    if (!url.startsWith('https://github.com/')) return null;
    const version = VersionNumbers.plain(tag);
    if (!version) return null;
    return {
      version,
      changes: typeof body === 'string' ? ReleaseCheck.changes(body) : [],
      url,
      publishedAt: typeof publishedAt === 'string' ? publishedAt : '',
      hasUpdateFiles: ReleaseCheck.hasUpdateFiles(assets),
    };
  }

  // Whether assets, a release's files as GitHub's REST API lists them, has an update file.
  // As the release workflow adds every system's at once, one means the release has them
  // all. When assets isn't a list, it has none.
  private static hasUpdateFiles(assets: unknown): boolean {
    if (!Array.isArray(assets)) return false;
    return assets.some((asset: unknown) => {
      // It's JSON from GitHub, so the asset is read as an object whose name is checked.
      const name = typeof asset === 'object' && asset !== null ? (asset as Record<string, unknown>).name : undefined;
      return typeof name === 'string' && ReleaseCheck.UPDATE_FILE.test(name);
    });
  }

  // What a release's notes (body, in Markdown) say changed: the lines of its lists, each
  // without the author and link GitHub's notes end it with, but for the section that
  // welcomes new contributors.
  static changes(body: string): string[] {
    const changes: string[] = [];
    let welcoming = false;
    for (const line of body.split(/\r?\n/)) {
      if (line.startsWith('#')) {
        welcoming = ReleaseCheck.NEW_CONTRIBUTORS.test(line);
        continue;
      }
      const item = ReleaseCheck.LIST_LINE.exec(line);
      if (!item || welcoming) continue;
      const change = item[1].replace(ReleaseCheck.PULL_REQUEST_END, '').trim();
      if (change) changes.push(change);
    }
    return changes;
  }
}
