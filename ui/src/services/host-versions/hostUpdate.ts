// Whether a host has an update: whether the latest version of the host server, which
// floqix.com publishes (see LatestHostVersion), is newer than the one the host runs. Its
// tests run it in Node, which finds our files by their paths, with .ts.
import type { HostVersion } from '../../lib/bridge.ts';
import { VersionNumbers } from '../../lib/versionNumbers.ts';

export class HostUpdate {
  // Whether a host whose host server is at version, as it said as it connected, has an
  // update to latest. Not while either is unknown: the latest not yet read, or the host not
  // yet connected (undefined). Nor for a host server built by hand, which has no version
  // (''), as there's no telling what it's from. One from before versions (null) is older
  // than any.
  static isAvailable(version: HostVersion | undefined, latest: string | null): boolean {
    if (latest === null || version === undefined || version === '') return false;
    return version === null || VersionNumbers.isNewer(latest, version);
  }
}
