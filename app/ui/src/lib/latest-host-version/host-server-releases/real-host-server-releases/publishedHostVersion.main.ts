// Runs in the main process (see latestHostVersion.main.ts), and in the tests, as it needs no
// Electron: what the website says of the latest host server, host-server.json, which it
// publishes with each image of the container, from the same files (see website.yml): its
// version, the same for a container and an SSH host, and the version of the protocol it
// speaks (see Protocol.VERSION in app/host/src/protocol/protocol.ts).
import { VersionNumbers } from '../../../versionNumbers.ts';

export class PublishedHostVersion {
  // The latest version that an app speaking protocol can use, from what the website
  // published (published), or null when it says none, or one that speaks another protocol,
  // as updating a host to that would leave the app unable to use it until the app is
  // updated too.
  static usable(published: unknown, protocol: number) {
    if (!published || typeof published !== 'object' || !('version' in published) || !('protocol' in published)) return null;
    const { version } = published;
    if (typeof version !== 'string' || published.protocol !== protocol) return null;
    return VersionNumbers.plain(version) ?? null;
  }
}
