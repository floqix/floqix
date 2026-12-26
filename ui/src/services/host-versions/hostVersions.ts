// The version of the host server on each host, and the latest one, for the Hosts page and
// the sidebar's Hosts row, which show which hosts have an update. The main process learns
// a host's version as it connects (see HostConnections), and the latest from floqix.com
// (see LatestHostVersion), and says each, then each time it changes, which this keeps for
// the page.
//
// One HostVersions keeps it for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it
// (HostVersions.Context), and a component gets it with HostVersions.useHostVersions.
import { createContext, useContext, useSyncExternalStore } from 'react';
import type { Host, HostVersion } from '../../lib/bridge';
import { HostUpdate } from './hostUpdate';

export class HostVersions {
  // Hands the one HostVersions down from renderer.tsx to every part of the page. It holds
  // null outside it, where there's none.
  static readonly Context = createContext<HostVersions | null>(null);

  // Each host's version as it last said, by the host's ID, for those that have connected.
  private readonly versions = new Map<number, HostVersion>();
  private latestVersion: string | null = null;
  private readonly listeners = new Set<() => void>();
  // Goes up with each change, for React to tell one state from the next.
  private version = 0;

  // Follows what the main process says, from the moment the page loads.
  constructor() {
    window.hosts.onVersion(this.takeVersion);
    window.hosts.onLatestVersion(this.takeLatest);
    void window.hosts.versions().then((versions) => {
      for (const [id, version] of versions) this.versions.set(id, version);
      this.changed();
    });
    void window.hosts.latestVersion().then(this.takeLatest);
  }

  // The HostVersions that renderer.tsx made, for a component that shows a host's version
  // or its update, which draws again each time one changes.
  static useHostVersions(): HostVersions {
    const versions = useContext(HostVersions.Context);
    if (!versions) throw new Error('useHostVersions found no HostVersions.Context above it (see renderer.tsx).');
    useSyncExternalStore(versions.subscribe, versions.getVersion);
    return versions;
  }

  // The version of the host server on the host with the ID id, or undefined until it has
  // connected (see HostVersion).
  versionOf(id: number): HostVersion | undefined {
    return this.versions.get(id);
  }

  // The latest version of the host server, or null until the app has read it.
  latest(): string | null {
    return this.latestVersion;
  }

  // Whether the host with the ID id has an update to the latest version.
  hasUpdate(id: number): boolean {
    return HostUpdate.isAvailable(this.versionOf(id), this.latestVersion);
  }

  // How many of hosts have an update.
  countWithUpdate(hosts: Host[]): number {
    return hosts.filter((host) => this.hasUpdate(host.id)).length;
  }

  private readonly takeVersion = (id: number, version: HostVersion) => {
    this.versions.set(id, version);
    this.changed();
  };

  private readonly takeLatest = (latest: string | null) => {
    this.latestVersion = latest;
    this.changed();
  };

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getVersion = () => this.version;

  private changed() {
    this.version++;
    for (const listener of this.listeners) listener();
  }
}
