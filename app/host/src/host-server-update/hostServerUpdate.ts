// The host server's update of itself, which an app asks for (see update in Requests):
// RealHostServerUpdate, which downloads the latest version and installs it here, or
// MockHostServerUpdate, for the tests.
export abstract class HostServerUpdate {
  // The install that's under way, or done, which each app that asks meanwhile gets too, as two
  // can at once. One that fails is over, so the next app to ask starts another.
  private latest: Promise<string> | undefined;

  // Installs the latest version in place of the one that runs, and resolves with which it is, or
  // rejects with why it can't. The server goes on as it was either way, until it restarts.
  install() {
    this.latest ??= this.installLatest().catch((error: unknown) => {
      this.latest = undefined;
      throw error;
    });
    return this.latest;
  }

  // Installs it, for install.
  protected abstract installLatest(): Promise<string>;

  // Restarts the server, which runs the version that's installed from then on.
  abstract restart(): void;
}
