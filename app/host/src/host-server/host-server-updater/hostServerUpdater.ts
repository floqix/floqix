// The base class of what updates the host server, when an app asks for it (see update in
// Requests): RealHostServerUpdater, which downloads the latest version and installs it here, or
// MockHostServerUpdater, for the tests. HostServerUpdaterProvider says which of the two it gets.
export abstract class HostServerUpdater {
  // The install that's under way, or done, which each app that asks meanwhile gets too, as two
  // can at once. One that fails is over, so the next app to ask starts another.
  private latest?: Promise<string>;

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
