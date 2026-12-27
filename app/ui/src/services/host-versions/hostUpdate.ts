// The update a host has: the latest version of the host server, which floqix.com publishes
// (see LatestHostVersion), when it's newer than the one the host runs. Its tests run it in
// Node, which finds our files by their paths, with .ts.
import type { HostVersion } from '../../lib/bridge.ts';
import { VersionNumbers } from '../../lib/versionNumbers.ts';

export class HostUpdate {
  // The version that a host whose host server is at version, as it said as it connected, has
  // an update to: latest, or undefined when it has none. It has none while either is unknown:
  // the latest not yet read, or the host not yet connected (undefined). Nor has a host server
  // built by hand, which has no version (''), as there's no telling what it's from. One from
  // before versions (null) is older than any.
  static availableFor(version: HostVersion | undefined, latest: string | null): string | undefined {
    if (latest === null || version === undefined || version === '') return undefined;
    return version === null || VersionNumbers.isNewer(latest, version) ? latest : undefined;
  }
}
