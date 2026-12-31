// What RealHostServerUpdater works with.
export interface RealHostServerUpdaterOptions {
  // The URL of the archive that has the latest version (see packaging/pack.sh, beside src/).
  archive: string;
  // What the server runs on, one of Protocol.HOST_KINDS, whose own installer installs that
  // version.
  kind: string;
  // The version that runs now, or '' when it has none.
  version: string;
  // Stops the server, after which Docker or systemd starts it again.
  stop: () => void;
  log: (message: string) => void;
}
