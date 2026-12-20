// Whether you closed the banner that says Floqix is in early development with its ✕. As
// the user chose, it then stays closed for good, even after the app restarts (see
// EarlyDevelopmentBanner). It's kept in the page's localStorage, which lasts from one run
// of the app to the next, as the update banner's ✕ is (see DismissedUpdate).
export class DismissedBanner {
  private static readonly KEY = 'dismissed-early-development-banner';

  // Whether you closed the banner.
  static isDismissed(): boolean {
    return localStorage.getItem(DismissedBanner.KEY) !== null;
  }

  // Remembers that you closed the banner.
  static remember() {
    localStorage.setItem(DismissedBanner.KEY, 'yes');
  }
}
