// Runs in the main process (see appUpdates.main.ts): which of the app's releases on GitHub
// Settings' Updates tab lists, to go back to an earlier version when a newer one has a
// problem, or forward again (see RecentVersions). As the user asked, that's the latest
// release, with the releases before it from the last two weeks, or the two before it,
// whichever are more. It needs nothing from Electron, so its test runs in Node.
import type { AppRelease } from '../bridge.ts';
import { ReleaseCheck } from './release-check/releaseCheck.main.ts';
import { VersionNumbers } from '../versionNumbers.ts';

export class RecentReleases {
  // How long ago the releases before the latest may have been published, and how many of
  // them the list has however long ago they did, when there are that many.
  private static readonly WITHIN_MS = 14 * 24 * 60 * 60 * 1000;
  private static readonly AT_LEAST = 2;

  // The oldest version the list goes back to. The versions before it were called Agentic
  // IDE and kept their data in a folder of that name, which 1.2.0 moved to Floqix's (see
  // DataFolder), so going back to one would find none of your sessions; and their Windows
  // installer isn't signed, which Smart App Control won't run.
  private static readonly OLDEST = '1.2.0';

  // The releases to list, newest first, from releases, the repository's releases as
  // GitHub's REST API lists them, when latest is GitHub's latest release and it's now, in
  // ms since 1970: latest, then the releases before it that were published within two
  // weeks of now, or the two before it, whichever are more. A draft, a pre-release, a
  // release newer than latest, as one is while it's held back, and one older than OLDEST
  // are left out, and so is everything when releases isn't a list.
  static pick(releases: unknown, latest: string, now: number): AppRelease[] {
    if (!Array.isArray(releases)) return [];
    const listed = releases
      .map(ReleaseCheck.release)
      .filter((release): release is AppRelease => release !== null)
      .filter((release) => !VersionNumbers.isNewer(release.version, latest) && !VersionNumbers.isNewer(RecentReleases.OLDEST, release.version))
      .toSorted((release, other) => VersionNumbers.newestFirst(release.version, other.version));
    const newest = listed.filter((release) => VersionNumbers.isSame(release.version, latest));
    const before = listed.filter((release) => VersionNumbers.isNewer(latest, release.version));
    const recent = before.slice(RecentReleases.AT_LEAST).filter((release) => RecentReleases.cameOutWithin(release, now));
    return [...newest, ...before.slice(0, RecentReleases.AT_LEAST), ...recent];
  }

  // Whether release was published within two weeks of now. One whose date GitHub doesn't
  // give didn't.
  private static cameOutWithin(release: AppRelease, now: number) {
    return now - Date.parse(release.publishedAt) <= RecentReleases.WITHIN_MS;
  }
}
