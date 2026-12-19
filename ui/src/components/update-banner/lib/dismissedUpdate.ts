// The version whose update banner you closed with its ✕, which, as the user asked, doesn't
// show again, even after the app restarts (see UpdateBanner). It's kept in the page's
// localStorage, which lasts from one run of the app to the next, as the permission mode
// last picked is (see PermissionModePicker).
export class DismissedUpdate {
  private static readonly KEY = 'dismissed-update';

  // The version you closed the banner on last, or null for none.
  static version(): string | null {
    return localStorage.getItem(DismissedUpdate.KEY);
  }

  // Remembers that you closed the banner on version.
  static remember(version: string) {
    localStorage.setItem(DismissedUpdate.KEY, version);
  }
}
