// The version of the host server on each host, whether it can update itself, and the latest
// version, for the Hosts page and the sidebar's Hosts row, which show which hosts have an
// update; and whether claude there loads the copies of what you've added, for a project's page.
// The main process learns all but the latest version as it connects to a host (see HostClients),
// and that one from floqix.com (see LatestHostVersion), and says each, then each time it changes,
// which this keeps for the page.
//
// One HostVersions keeps it for the whole page, a service that components are handed
// rather than import: renderer.tsx makes it as the page loads and provides it
// (HostVersions.Context), and a component gets it with HostVersions.useHostVersions.
import { useContext } from 'react';
import type { Host, HostServerVersion, LatestHostServer } from '../../lib/bridge';
import { ChangeNotifier } from '../../lib/changeNotifier';
import { HostUpdate } from './hostUpdate';
import { ServiceContext } from '../../lib/serviceContext';

export class HostVersions {
  // Hands the one HostVersions down from renderer.tsx to every part of the page. It holds
  // nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<HostVersions>();

  // What each host's host server said of itself as it last connected, by the host's ID, for those
  // that have connected, and the latest version, once the app has read it.
  private readonly versions = new Map<number, HostServerVersion>();
  private latestVersion?: string;
  private readonly changes = new ChangeNotifier();

  // Follows what the main process says, from the moment the page loads.
  constructor() {
    window.hosts.onVersion(this.takeVersion);
    window.hosts.onLatestVersion((latest) => this.takeLatest(latest));
    void window.hosts.versions().then((versions) => {
      for (const each of versions) this.keep(...each);
      this.changes.notify();
    });
    void window.hosts.latestVersion().then((latest) => this.takeLatest(latest));
  }

  // The HostVersions that renderer.tsx made, for a component that shows a host's version
  // or its update, which draws again each time one changes.
  static useHostVersions(): HostVersions {
    const versions = useContext(HostVersions.Context);
    if (!versions) throw new Error('useHostVersions found no HostVersions.Context above it (see renderer.tsx).');
    ChangeNotifier.useChanges(versions.changes);
    return versions;
  }

  // What the host server on the host with the ID id said of itself, its version among it, or
  // undefined until it has connected (see HostServerVersion).
  versionOf(id: number) {
    return this.versions.get(id);
  }

  // The same of every host that has connected, by the host's ID.
  said(): ReadonlyMap<number, HostServerVersion> {
    return this.versions;
  }

  // Whether the host server on the host with the ID id can update itself, as the app's
  // Update then has it do, with nothing to run there (see HostsBridge.update).
  updatesItself(id: number): boolean {
    return this.versions.get(id)?.updatesItself ?? false;
  }

  // Whether the host server on the host with the ID id is from before claude there loaded the
  // copies in a project's .floqix folder, as version 1.11.0's is, so that Claude there has none of
  // what you've added until it's updated. Not until it has connected, as nothing says so yet.
  isBeforeCopies(id: number): boolean {
    const said = this.versionOf(id);
    return said !== undefined && !said.loadsCopies;
  }

  // The latest version of the host server, or undefined until the app has read it.
  latest() {
    return this.latestVersion;
  }

  // The version that the host with the ID id has an update to, or undefined when it has none.
  updateOf(id: number) {
    return HostUpdate.availableFor(this.versionOf(id), this.latestVersion);
  }

  // How many of hosts have an update.
  countWithUpdate(hosts: Host[]): number {
    return hosts.filter((host) => this.updateOf(host.id) !== undefined).length;
  }

  private readonly takeVersion = (id: number, version: HostServerVersion) => {
    this.keep(id, version);
    this.changes.notify();
  };

  // The latest version, as the main process says it, once it has one.
  private takeLatest({ version }: LatestHostServer) {
    this.latestVersion = version;
    this.changes.notify();
  }

  // Keeps what the host with the ID id said as it last connected.
  private keep(id: number, version: HostServerVersion) {
    this.versions.set(id, version);
  }
}
