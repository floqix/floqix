// The version of the host server on each host, whether it can update itself, and the latest
// version, for the Hosts page and the sidebar's Hosts row, which show which hosts have an
// update. The main process learns the first two as it connects to a host (see HostClients), and
// the latest from floqix.com (see LatestHostVersion), and says each, then each time it changes,
// which this keeps for the page.
//
// One HostVersions keeps it for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it
// (HostVersions.Context), and a component gets it with HostVersions.useHostVersions.
import { useContext } from 'react';
import type { Host, HostVersion } from '../../lib/bridge';
import { ChangeNotifier } from '../../lib/changeNotifier';
import { HostUpdate } from './hostUpdate';
import { ServiceContext } from '../../lib/serviceContext';

export class HostVersions {
  // Hands the one HostVersions down from renderer.tsx to every part of the page. It holds
  // nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<HostVersions>();

  // Each host's version as it last said, by the host's ID, for those that have connected,
  // and the IDs of those that said they can update themselves.
  private readonly versions = new Map<number, HostVersion>();
  private readonly updatingThemselves = new Set<number>();
  private latestVersion?: string;
  private readonly changes = new ChangeNotifier();

  // Follows what the main process says, from the moment the page loads.
  constructor() {
    window.hosts.onVersion(this.takeVersion);
    window.hosts.onLatestVersion((latest) => this.takeLatest(latest ?? undefined));
    void window.hosts.versions().then((versions) => {
      for (const each of versions) this.keep(...each);
      this.changes.notify();
    });
    void window.hosts.latestVersion().then((latest) => this.takeLatest(latest ?? undefined));
  }

  // The HostVersions that renderer.tsx made, for a component that shows a host's version
  // or its update, which draws again each time one changes.
  static useHostVersions(): HostVersions {
    const versions = useContext(HostVersions.Context);
    if (!versions) throw new Error('useHostVersions found no HostVersions.Context above it (see renderer.tsx).');
    ChangeNotifier.useChanges(versions.changes);
    return versions;
  }

  // The version of the host server on the host with the ID id, or undefined until it has
  // connected (see HostVersion).
  versionOf(id: number) {
    return this.versions.get(id);
  }

  // Whether the host server on the host with the ID id can update itself, as the app's
  // Update then has it do, with nothing to run there (see HostsBridge.update).
  updatesItself(id: number): boolean {
    return this.updatingThemselves.has(id);
  }

  // The latest version of the host server, or undefined until the app has read it.
  latest() {
    return this.latestVersion;
  }

  // The version that the host with the ID id has an update to, or undefined when it has none.
  updateOf(id: number) {
    return HostUpdate.availableFor(this.latestVersion, this.versionOf(id));
  }

  // How many of hosts have an update.
  countWithUpdate(hosts: Host[]): number {
    return hosts.filter((host) => this.updateOf(host.id) !== undefined).length;
  }

  private readonly takeVersion = (id: number, version: HostVersion, updatesItself: boolean) => {
    this.keep(id, version, updatesItself);
    this.changes.notify();
  };

  // The latest version, as the main process says it, or undefined while it has none.
  private takeLatest(latest?: string) {
    this.latestVersion = latest;
    this.changes.notify();
  }

  // Keeps what the host with the ID id said as it last connected.
  private keep(id: number, version: HostVersion, updatesItself: boolean) {
    this.versions.set(id, version);
    if (updatesItself) this.updatingThemselves.add(id);
    else this.updatingThemselves.delete(id);
  }
}
