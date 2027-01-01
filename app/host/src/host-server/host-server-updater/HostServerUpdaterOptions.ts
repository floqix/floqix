// What a host server tells what updates it (see HostServerUpdater).
export interface HostServerUpdaterOptions {
  // What the server runs on, one of Protocol.HOST_KINDS, whose own installer installs the latest
  // version.
  kind: string;
  // The version that runs now, or '' when it has none.
  version: string;
  // Ends the program that the server runs in, which Docker or systemd then starts again.
  restart: () => void;
  log: (message: string) => void;
}
