import type { HostKind } from '../../protocol.ts';

// What RealHostServerUpdate works with.
export interface RealHostServerUpdateOptions {
  // The URL of the archive that has the latest version (see packaging/pack.sh, beside src/).
  archive: string;
  // What the server runs on, whose own installer installs that version.
  kind: HostKind;
  // The version that runs now, or '' when it has none.
  version: string;
  // Stops the server, after which Docker or systemd starts it again.
  stop: () => void;
  log: (message: string) => void;
}
