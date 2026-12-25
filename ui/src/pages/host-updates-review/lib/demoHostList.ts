import type { Tab } from '@/lib/bridge';
import type { DemoHost } from './interfaces/DemoHost';

// Whether a host has an update: none, one it can do without (available), or one it can't,
// as the app can't connect to it until it's updated (needed).
export type HostUpdate = 'none' | 'available' | 'needed';

// The hosts every demo starts from, the same in each so that only the design differs, and
// what updating one leaves. Each change makes another list, which the demo keeps in state.
export class DemoHostList {
  // The latest version of the host server that the app could find published.
  static readonly LATEST = '1.6.7';

  private readonly hosts: DemoHost[];

  constructor(hosts: DemoHost[]) {
    this.hosts = hosts;
  }

  // The local machine, which is never out of date, as it runs the app's own host server; a
  // container on a remote host with Claude working in two sessions; an SSH host with nothing
  // under way; a container on the local machine, which the app recreates itself; and a
  // container so old that the app can't connect to it.
  static start() {
    return new DemoHostList([
      { key: 'local', name: 'Local machine', kind: 'local', where: 'Your local machine', status: 'connected', sessions: DemoHostList.sessions(['working', 'read']) },
      { key: 'build-box', name: 'build-box', kind: 'container', where: 'Container · build-box.lan:2222', status: 'connected', version: '1.6.3', sessions: DemoHostList.sessions(['working', 'working', 'unread']) },
      { key: 'gpu-01', name: 'gpu-01', kind: 'ssh', where: 'SSH host · 10.0.4.21:2222', status: 'connected', version: '1.6.5', sessions: DemoHostList.sessions(['read']) },
      { key: 'docker', name: 'floqix', kind: 'container', where: 'Container · Local machine', status: 'connected', version: '1.6.4', local: true, sessions: DemoHostList.sessions(['unread']) },
      { key: 'old-box', name: 'old-box', kind: 'container', where: 'Container · old-box.lan:2222', status: 'too-old', sessions: DemoHostList.sessions(['read', 'read']) },
    ]);
  }

  all() {
    return this.hosts;
  }

  // The hosts that have an update of either kind.
  withUpdates() {
    return this.hosts.filter((host) => DemoHostList.updateOf(host) !== 'none');
  }

  // The list once the host keyed key is on the latest version, connected, with Claude no
  // longer working there, as updating it ended each claude.
  updated(key: string) {
    return new DemoHostList(
      this.hosts.map((host) =>
        host.key === key
          ? { ...host, status: 'connected' as const, version: DemoHostList.LATEST, sessions: host.sessions.map((session) => ({ ...session, working: false })) }
          : host,
      ),
    );
  }

  static updateOf(host: DemoHost): HostUpdate {
    if (host.status === 'too-old') return 'needed';
    if (host.version === undefined || host.version === DemoHostList.LATEST) return 'none';
    return 'available';
  }

  static workingIn(host: DemoHost) {
    return host.sessions.filter((session) => session.working).length;
  }

  // Sessions in each state given, for the Sessions column.
  private static sessions(states: ('working' | 'unread' | 'read')[]): Tab[] {
    return states.map((state, index) => ({
      id: index + 1,
      title: `Session ${index + 1}`,
      projectId: 1,
      working: state === 'working',
      unseen: state === 'unread',
    }));
  }
}
