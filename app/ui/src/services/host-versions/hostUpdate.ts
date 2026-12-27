// The update a host has: the latest version of the host server, which floqix.com publishes
// (see LatestHostVersion), when it's newer than the one the host runs. Its tests run it in
// Node, which finds our files by their paths, with .ts.
import type { HostServerVersion } from '../../lib/bridge.ts';
import { VersionNumbers } from '../../lib/versionNumbers.ts';

export class HostUpdate {
  // The version that a host whose host server said said as it connected has an update to:
  // latest, or undefined when it has none. It has none while either is unknown: the latest not
  // yet read, or the host not yet connected (no said). Nor has a host server built by hand,
  // which has an empty version, as there's no telling what it's from. One from before versions,
  // which says none, is older than any.
  static availableFor(said?: HostServerVersion, latest?: string): string | undefined {
    if (latest === undefined || said === undefined || said.version === '') return undefined;
    return said.version === undefined || VersionNumbers.isNewer(latest, said.version) ? latest : undefined;
  }
}
