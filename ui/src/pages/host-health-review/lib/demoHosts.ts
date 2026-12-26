import type { Tab } from '@/lib/bridge';
import type { SessionState } from '@/lib/sessionStates';
import type { DemoHost } from './interfaces/DemoHost';

// The hosts in every demo, the same in each, so that only the design differs. All of them
// are made up.
export class DemoHosts {
  // The host that something is wrong on: a container on another machine, where two sessions
  // have stopped on an error.
  static readonly TROUBLED = 'build-box';

  private static readonly HOSTS: DemoHost[] = [
    {
      key: 'local',
      name: 'Local machine',
      kind: 'local',
      where: 'Where Floqix runs',
      claudeVersion: '2.1.208',
      sessions: DemoHosts.sessions({ 'Tidy up the docs': 'working', 'Pick a font': 'read' }),
      projects: ['handbook'],
    },
    {
      key: DemoHosts.TROUBLED,
      name: 'build-box',
      kind: 'container',
      where: 'Container · build-box.lan',
      version: '1.7.0',
      claudeVersion: '2.1.208',
      sessions: DemoHosts.sessions({ 'Speed up the build': 'failed', 'Fix the flaky test': 'failed', 'Upgrade Node': 'read' }),
      projects: ['api', 'web'],
    },
    {
      key: 'gpu-01',
      name: 'gpu-01',
      kind: 'ssh',
      where: 'SSH host · dev@10.0.4.21',
      version: '1.7.0',
      claudeVersion: '2.1.206',
      sessions: DemoHosts.sessions({ 'Train on the new data': 'working' }),
      projects: ['models'],
    },
    {
      key: 'lab',
      name: 'lab',
      kind: 'container',
      where: 'Container · 10.0.4.35',
      version: '1.7.0',
      claudeVersion: '2.1.208',
      sessions: DemoHosts.sessions({ 'Read the sensor logs': 'unread' }),
      projects: ['sensors'],
    },
  ];

  // Every host, with the sessions that an error can stop stopped on it (stopped), or with
  // Claude at work in them, as it is again once the host is, as a chat sends your message
  // again by itself once you've signed in.
  static all(stopped: boolean) {
    if (stopped) return DemoHosts.HOSTS;
    return DemoHosts.HOSTS.map((host) => ({ ...host, sessions: host.sessions.map((session) => (session.failed ? { ...session, failed: false, working: true } : session)) }));
  }

  // A session for each title, in the state given.
  private static sessions(states: Record<string, SessionState>): Tab[] {
    return Object.entries(states).map(([title, state], index) => ({
      id: index + 1,
      title,
      projectId: 1,
      working: state === 'working',
      failed: state === 'failed',
      unseen: state === 'unread',
      lastMessageAt: 1,
    }));
  }
}
