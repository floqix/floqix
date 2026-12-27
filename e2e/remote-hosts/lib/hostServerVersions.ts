// The versions of the app's host server that the mock internet can have as the latest (see
// MockInternet.publish): the one that the tests' hosts are set up with, and a newer one, for
// them to update to. Both are this checkout's own, so they differ in their number alone.
export class HostServerVersions {
  static readonly INSTALLED = '1.0.0';
  static readonly NEWER = '1.0.1';
  static readonly ALL = [HostServerVersions.INSTALLED, HostServerVersions.NEWER];
}
