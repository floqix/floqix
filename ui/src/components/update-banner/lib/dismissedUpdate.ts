// The version whose update banner you closed with its ✕. As the user asked, the banner
// then stays closed, even after the app restarts, until a version newer than that one is
// out: neither that version nor an older one shows it again (see UpdateBanner). It's kept
// in the page's localStorage, which lasts from one run of the app to the next, as the
// permission mode last picked is (see PermissionModePicker).
export class DismissedUpdate {
  private static readonly KEY = 'dismissed-update';

  // A version's three numbers, such as 1.2.0's, as the main process writes the version
  // the banner offers (see ReleaseCheck).
  private static readonly VERSION = /^(\d+)\.(\d+)\.(\d+)$/;

  // The version you closed the banner on last, or null for none.
  static version(): string | null {
    return localStorage.getItem(DismissedUpdate.KEY);
  }

  // Remembers that you closed the banner on version.
  static remember(version: string) {
    localStorage.setItem(DismissedUpdate.KEY, version);
  }

  // Whether the banner stays closed for version once you closed it on dismissed, or null
  // for none: unless version is newer, with a higher first number, or the same and a
  // higher second, or both the same and a higher third. When either hasn't three
  // numbers, it doesn't stay closed.
  static hides(version: string, dismissed: string | null): boolean {
    if (dismissed === null) return false;
    const offered = DismissedUpdate.numbers(version);
    const closed = DismissedUpdate.numbers(dismissed);
    if (!offered || !closed) return false;
    const differsAt = offered.findIndex((number, index) => number !== closed[index]);
    return differsAt === -1 || offered[differsAt] < closed[differsAt];
  }

  // The three numbers of version, or null when it hasn't three.
  private static numbers(version: string): [number, number, number] | null {
    const match = DismissedUpdate.VERSION.exec(version);
    return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
  }
}
