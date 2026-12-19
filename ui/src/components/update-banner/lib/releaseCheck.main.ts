// Runs in the main process (see UpdateBanner.main.ts): whether a release on GitHub is a
// newer version of the app than the one running, and what it says changed. It needs
// nothing from Electron, so its test runs in Node.
import type { AppUpdate } from '../../../lib/bridge.ts';

export class ReleaseCheck {
  // A version's three numbers, from a release's tag, such as v1.2.0, or from the app's
  // own version, such as 1.1.0. What follows them, such as -beta.1, is left out.
  private static readonly VERSION = /^v?(\d+)\.(\d+)\.(\d+)/;

  // A line of a list in Markdown, such as "* Fix the sidebar", and the end that GitHub's
  // notes give each pull request, " by @someone in https://github.com/…/pull/12".
  private static readonly LIST_LINE = /^\s*[*-]\s+(.+)$/;
  private static readonly PULL_REQUEST_END = /\s+by\s+@[\w-]+\s+in\s+https?:\/\/\S+$/;

  // The section of GitHub's notes that welcomes new contributors, which says nothing about
  // what changed.
  private static readonly NEW_CONTRIBUTORS = /^#+\s*new contributors/i;

  // The newer version in release, the latest release as GitHub's REST API gives it, when
  // it's newer than running, the version of the app running; otherwise, or when release
  // isn't one, null. A draft or a pre-release is never newer, though GitHub's latest
  // release is neither.
  static newer(release: unknown, running: string): AppUpdate | null {
    if (typeof release !== 'object' || release === null) return null;
    // JSON from GitHub, so each field is checked before it's used.
    const { tag_name: tag, html_url: url, published_at: publishedAt, body, draft, prerelease } = release as Record<
      string,
      unknown
    >;
    if (typeof tag !== 'string' || typeof url !== 'string' || draft === true || prerelease === true) return null;
    if (!url.startsWith('https://github.com/')) return null;
    const version = ReleaseCheck.numbers(tag);
    if (!version || !ReleaseCheck.isNewer(tag, running)) return null;
    return {
      version: version.join('.'),
      running,
      changes: typeof body === 'string' ? ReleaseCheck.changes(body) : [],
      url,
      publishedAt: typeof publishedAt === 'string' ? publishedAt : '',
    };
  }

  // Whether version, such as v1.2.0 or 1.2.0, is newer than than: a higher first number,
  // or the same and a higher second, or both the same and a higher third. A version
  // without three numbers is never newer, and anything is newer than one.
  static isNewer(version: string, than: string): boolean {
    const mine = ReleaseCheck.numbers(version);
    if (!mine) return false;
    const theirs = ReleaseCheck.numbers(than);
    if (!theirs) return true;
    for (let i = 0; i < 3; i++) {
      if (mine[i] !== theirs[i]) return mine[i] > theirs[i];
    }
    return false;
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

  // The three numbers at the start of version, or null when it hasn't three.
  private static numbers(version: string): [number, number, number] | null {
    const match = ReleaseCheck.VERSION.exec(version);
    return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
  }
}
