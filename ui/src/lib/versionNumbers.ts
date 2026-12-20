// A version of the app, such as 1.2.0, or a release's tag, such as v1.2.0, read as its
// three numbers and compared as numbers, so that 1.10.0 is newer than 1.9.0. What
// follows the numbers, such as -beta.1, is left out. The main process compares the
// releases it finds on GitHub with it (see ReleaseCheck and RecentReleases), and the page
// the versions Settings lists (see RecentVersions), as it needs nothing from either.
export class VersionNumbers {
  private static readonly VERSION = /^v?(\d+)\.(\d+)\.(\d+)/;

  // version's three numbers with dots between them, such as 1.2.0 for v1.2.0, or null
  // when it hasn't three.
  static plain(version: string): string | null {
    return VersionNumbers.numbers(version)?.join('.') ?? null;
  }

  // Whether version is the same version as other: the same three numbers. A version
  // without three numbers is never the same as another.
  static isSame(version: string, other: string): boolean {
    return VersionNumbers.difference(version, other) === 0;
  }

  // Whether version is newer than other: a higher first number, or the same and a higher
  // second, or both the same and a higher third. A version without three numbers is
  // never newer than another, nor another newer than it.
  static isNewer(version: string, other: string): boolean {
    return (VersionNumbers.difference(version, other) ?? 0) > 0;
  }

  // For sorting versions newest first: below 0 when version is newer than other, above 0
  // when it's older, and 0 when they're the same or either hasn't three numbers.
  static newestFirst(version: string, other: string): number {
    return -(VersionNumbers.difference(version, other) ?? 0);
  }

  // How far version is from other at the first number they differ in: above 0 when it's
  // newer, below 0 when it's older, 0 when they're the same, and null when either hasn't
  // three numbers.
  private static difference(version: string, other: string): number | null {
    const mine = VersionNumbers.numbers(version);
    const theirs = VersionNumbers.numbers(other);
    if (!mine || !theirs) return null;
    const differsAt = mine.findIndex((number, index) => number !== theirs[index]);
    return differsAt === -1 ? 0 : mine[differsAt] - theirs[differsAt];
  }

  // The three numbers at the start of version, or null when it hasn't three.
  private static numbers(version: string): [number, number, number] | null {
    const match = VersionNumbers.VERSION.exec(version);
    return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
  }
}
