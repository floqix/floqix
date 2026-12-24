import type { SessionState } from '@/lib/sessionStates';
import type { DemoHost } from './interfaces/DemoHost';

// What the review's demos say of a host and its sessions.
export class HostWords {
  static readonly KINDS = { local: 'Local machine', container: 'Container', ssh: 'SSH host' };
  static readonly STATUSES = {
    connected: 'Connected',
    connecting: 'Connecting',
    offline: 'Offline',
    'signed-out': 'Claude is signed out',
  };
  static readonly STATES: Record<SessionState, string> = {
    asking: 'Needs your answer',
    waiting: 'Waits its turn',
    working: 'Working',
    failed: 'Stopped on an error',
    unread: 'Done, unread',
    read: 'Read',
  };

  // The line under the page's heading: how many there are, then only what needs you.
  static summary(hosts: DemoHost[]) {
    if (hosts.length === 1) return 'Claude runs on your local machine. Add a container or an SSH host to run it elsewhere too.';
    const count = (status: DemoHost['status']) => hosts.filter((host) => host.status === status).length;
    const asking = hosts.flatMap((host) => host.sessions).filter((session) => session.state === 'asking').length;
    const parts = [
      `${hosts.length} hosts`,
      count('offline') ? `${count('offline')} offline` : '',
      count('signed-out') ? `${count('signed-out')} signed out` : '',
      asking ? `${asking} ${asking === 1 ? 'session needs' : 'sessions need'} your answer` : '',
    ];
    return parts.filter(Boolean).join(' · ');
  }

  // Under a host's name: its kind and its address.
  static where(host: DemoHost) {
    return host.kind === 'local' ? host.address : `${HostWords.KINDS[host.kind]} · ${host.address}`;
  }

  static gigabytes(value: number) {
    return `${value >= 10 ? Math.round(value) : value.toFixed(1)} GB`;
  }

  // Whether the search's words are in the host's name, address or projects.
  static matches(host: DemoHost, query: string) {
    return [host.name, HostWords.where(host), ...host.projects].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  }

  // Whether the app has figures for the host now.
  static measured(host: DemoHost) {
    return host.status === 'connected' || host.status === 'signed-out';
  }
}
