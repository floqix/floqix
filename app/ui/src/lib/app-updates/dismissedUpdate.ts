import { VersionNumbers } from '../versionNumbers.ts';

// The version the update banner stays closed for: the one you closed it on with its ✕,
// or the one you went back from in Settings (see RecentVersions). As the user asked, the
// banner then stays closed, even after the app restarts, until a version newer than that
// one is out: neither that version nor an older one shows it again (see UpdateBanner).
// It's kept in the page's localStorage, which lasts from one run of the app to the next,
// and from one version of it to another, as the permission mode last picked is (see
// PermissionModePicker).
export class DismissedUpdate {
  private static readonly KEY = 'dismissed-update';

  // The version the banner stays closed for, or nothing when it stays closed for none.
  static version() {
    return localStorage.getItem(DismissedUpdate.KEY) ?? undefined;
  }

  // Remembers that the banner stays closed for version, unless it already does, as it
  // does when it stays closed for a newer one.
  static remember(version: string) {
    if (DismissedUpdate.hides(version, DismissedUpdate.version())) return;
    localStorage.setItem(DismissedUpdate.KEY, version);
  }

  // Whether the banner stays closed for version once it stays closed for dismissed, left
  // out for none: when version is dismissed or older, compared as numbers (see
  // VersionNumbers). When either hasn't three numbers, it doesn't stay closed.
  static hides(version: string, dismissed?: string): boolean {
    if (dismissed === undefined) return false;
    return VersionNumbers.isSame(version, dismissed) || VersionNumbers.isNewer(dismissed, version);
  }
}
