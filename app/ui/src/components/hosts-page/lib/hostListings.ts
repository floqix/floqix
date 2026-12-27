// The rows of the Hosts page's table (see HostListing), from what the app keeps of its hosts,
// projects and sessions, and what the page says of them all. Its tests run it in Node, which
// finds our files by their paths, with .ts.
import { Availabilities } from '../../../lib/availability/availabilities.ts';
import type { Availability } from '../../../lib/availability/availability.ts';
import type { Host, HostServerVersion, Project, Tab } from '../../../lib/bridge.ts';
import { HostLine } from '../../../lib/hostLine.ts';
import { LocalMachine } from '../../../lib/localMachine.ts';
import { SessionStates } from '../../../lib/sessionStates.ts';
import type { HostListing } from './interfaces/HostListing.ts';
import { ContainerKind } from './listing-kind/containerKind.ts';
import { LocalMachineKind } from './listing-kind/localMachineKind.ts';
import { SshHostKind } from './listing-kind/sshHostKind.ts';

export class HostListings {
  // The local machine, then each host in the order they were added, with what's on it, how it is
  // (statusOf, see HostAvailability), and what its host server said of itself, by its ID, and
  // the version it has an update to (said and updateOf, see HostVersions).
  static of(
    { hosts, projects, tabs }: { hosts: Host[]; projects: Project[]; tabs: Tab[] },
    statusOf: (id: number) => Availability,
    { said, updateOf }: { said: ReadonlyMap<number, HostServerVersion>; updateOf: (id: number) => HostListing['update'] } = {
      said: new Map(),
      updateOf: () => undefined,
    },
  ): HostListing[] {
    const localProjects = projects.filter((project) => project.hostId === undefined);
    const local: HostListing = {
      id: LocalMachine.ID,
      name: 'Local machine',
      kind: LocalMachineKind.KIND,
      where: 'Where Floqix runs',
      status: statusOf(LocalMachine.ID),
      projects: localProjects,
      sessions: tabs.filter((tab) => tab.projectId === undefined || localProjects.some((project) => project.id === tab.projectId)),
    };
    return [
      local,
      ...hosts.map((host): HostListing => {
        const its = projects.filter((project) => project.hostId === host.id);
        return {
          id: host.id,
          host,
          name: host.name,
          kind: host.linux ? SshHostKind.KIND : ContainerKind.KIND,
          where: HostListings.whereOf(host),
          status: statusOf(host.id),
          said: said.get(host.id),
          update: updateOf(host.id),
          projects: its,
          sessions: tabs.filter((tab) => its.some((project) => project.id === tab.projectId)),
        };
      }),
    ];
  }

  // Those of listings whose name, address or projects have the search's words.
  static matching(listings: HostListing[], query: string) {
    const words = query.trim().toLowerCase();
    return listings.filter(({ name, where, projects }) => [name, where, ...projects.map((project) => project.name)].join('\n').toLowerCase().includes(words));
  }

  // The line under the page's heading: how many there are, then only what needs you.
  static summary(listings: HostListing[]) {
    if (listings.length === 1) return 'Claude runs on your local machine. Add a container or an SSH host to run it there too.';
    const unhealthy = listings.filter((each) => each.status === Availabilities.UNHEALTHY).length;
    const offline = listings.filter((each) => each.status === Availabilities.OFFLINE).length;
    const updates = listings.filter((each) => each.update).length;
    const asking = listings.flatMap((each) => each.sessions).filter((session) => SessionStates.of(session) === 'asking').length;
    return [
      `${listings.length} hosts`,
      unhealthy ? `${unhealthy} unhealthy` : '',
      offline ? `${offline} offline` : '',
      updates ? `${updates} with an update available` : '',
      asking ? `${asking} ${asking === 1 ? 'session needs' : 'sessions need'} your input` : '',
    ]
      .filter(Boolean)
      .join(' · ');
  }

  // What tells host from the others beside its name: its kind, and for an SSH host the user
  // Claude runs as and its address. A container is named by its address already, so that
  // comes only when its name is another. The port of either's SSH server comes only when it
  // isn't the usual one.
  private static whereOf(host: Host) {
    if (host.linux) {
      const port = host.linux.port === HostLine.DEFAULT_PORT ? '' : `:${host.linux.port}`;
      return `SSH host · ${host.linux.user}@${host.address}${port}`;
    }
    const target = host.reach === undefined ? undefined : HostLine.read(host.reach);
    const port = target && 'addresses' in target ? target.addresses[0]?.port : undefined;
    const suffix = port === undefined || port === HostLine.DEFAULT_PORT ? '' : `:${port}`;
    return host.name === host.address && !suffix ? 'Container' : `Container · ${host.address}${suffix}`;
  }
}
