// The rows of the Hosts page's table (see HostListing), from what the app keeps of its hosts,
// projects and sessions, and what the page says of them all. Its tests run it in Node, which
// finds our files by their paths, with .ts.
import type { Host, HostStatus, HostVersion, Project, SignInState, Tab } from '../../../lib/bridge.ts';
import { HostLine } from '../../../lib/hostLine.ts';
import { SessionStates } from '../../../lib/sessionStates.ts';
import { HostUpdate } from '../../../services/host-versions/hostUpdate.ts';
import type { HostListing } from './HostListing.ts';

export class HostListings {
  // What a sign-in that's under way is at.
  private static readonly SIGNING_IN: SignInState['step'][] = ['opening', 'browser', 'code', 'finishing'];

  // The local machine, then each host in the order they were added, with what's on it, and
  // its version (versionOf) and whether it has an update to latest.
  static of(
    { hosts, projects, tabs }: { hosts: Host[]; projects: Project[]; tabs: Tab[] },
    statusOf: (id: number) => HostStatus,
    signInOf: (id: number) => SignInState | undefined,
    { versionOf, latest }: { versionOf: (id: number) => HostVersion | undefined; latest: string | null } = { versionOf: () => undefined, latest: null },
  ): HostListing[] {
    const localProjects = projects.filter((project) => project.hostId === undefined);
    const local: HostListing = {
      key: 'local',
      name: 'Local machine',
      kind: 'local',
      where: 'Where Floqix runs',
      status: 'connected',
      projects: localProjects,
      sessions: tabs.filter((tab) => tab.projectId == null || localProjects.some((project) => project.id === tab.projectId)),
    };
    return [
      local,
      ...hosts.map((host): HostListing => {
        const its = projects.filter((project) => project.hostId === host.id);
        const version = versionOf(host.id);
        return {
          key: String(host.id),
          host,
          name: host.name,
          kind: host.linux ? 'ssh' : 'container',
          where: HostListings.whereOf(host),
          status: HostListings.statusOf(host, statusOf(host.id), signInOf(host.id)),
          version,
          update: latest !== null && HostUpdate.isAvailable(version, latest) ? latest : undefined,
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
    const count = (status: HostListing['status']) => listings.filter((each) => each.status === status).length;
    const updates = listings.filter((each) => each.update).length;
    const asking = listings.flatMap((each) => each.sessions).filter((session) => SessionStates.of(session) === 'asking').length;
    return [
      `${listings.length} hosts`,
      count('offline') ? `${count('offline')} offline` : '',
      count('not-set-up') ? `${count('not-set-up')} not set up` : '',
      count('not-installed') ? `${count('not-installed')} without Claude Code` : '',
      count('signed-out') ? `${count('signed-out')} signed out` : '',
      updates ? `${updates} with an update available` : '',
      asking ? `${asking} ${asking === 1 ? 'session needs' : 'sessions need'} your input` : '',
    ]
      .filter(Boolean)
      .join(' · ');
  }

  // Whether Claude can work on host: what keeps the app from reaching it comes first, as
  // nothing else can be known until it does, then whether Claude Code is installed there, and
  // then whether Claude is signed in.
  // Until the host has said, it counts as connected.
  private static statusOf(host: Host, status: HostStatus, signIn: SignInState | undefined): HostListing['status'] {
    if (host.linux && host.reach === undefined) return 'not-set-up';
    if (status !== 'connected') return status;
    if (signIn?.step === 'not-installed' || signIn?.step === 'installing' || signIn?.step === 'signed-out') return signIn.step;
    return signIn && HostListings.SIGNING_IN.includes(signIn.step) ? 'signing-in' : 'connected';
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
