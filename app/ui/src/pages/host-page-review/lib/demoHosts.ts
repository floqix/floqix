import type { Project, Tab } from '../../../lib/bridge.ts';
import type { SessionState } from '../../../lib/sessionStates.ts';
import type { DemoHost } from './interfaces/DemoHost.ts';

// The hosts in every demo, the same in each, so that only the design differs. All of them are
// made up.
export class DemoHosts {
  // The host whose problem you pick under a demo: a container on another machine.
  static readonly TROUBLED = 'build-box';

  // The latest version of the host server, the one before it, and one from before the health
  // checks.
  static readonly LATEST = '1.8.1';
  static readonly PREVIOUS = '1.8.0';
  static readonly OLD = '1.7.0';

  private static readonly HOSTS: DemoHost[] = [
    {
      key: 'local',
      name: 'Local machine',
      kind: 'local',
      where: 'Where Floqix runs',
      status: 'connected',
      projects: DemoHosts.projects(['handbook', '/home/sam/handbook']),
      sessions: DemoHosts.sessions({ 'Tidy up the docs': 'working', 'Pick a font': 'read' }),
      disk: { free: 212, total: 500 },
    },
    {
      key: DemoHosts.TROUBLED,
      host: { id: 1, name: DemoHosts.TROUBLED, address: 'build-box.lan', reach: 'build-box.lan' },
      name: DemoHosts.TROUBLED,
      kind: 'container',
      where: 'Container · build-box.lan',
      status: 'connected',
      version: DemoHosts.LATEST,
      projects: DemoHosts.projects(['api', '/workspace'], ['web', '/workspace']),
      sessions: DemoHosts.sessions({ 'Speed up the build': 'working', 'Fix the flaky test': 'unread', 'Upgrade Node': 'read' }),
      disk: { free: 38, total: 64 },
      memory: { free: 9.4, total: 16 },
    },
    {
      key: 'gpu-01',
      host: { id: 2, name: 'gpu-01', address: '10.0.4.21', reach: '10.0.4.21', linux: { user: 'dev', port: 2222 } },
      name: 'gpu-01',
      kind: 'ssh',
      where: 'SSH host · dev@10.0.4.21',
      status: 'connected',
      version: DemoHosts.PREVIOUS,
      update: DemoHosts.LATEST,
      projects: DemoHosts.projects(['models', '/home/dev/models'], ['datasets', '/home/dev/datasets']),
      sessions: DemoHosts.sessions({
        'Train on the new data': 'asking',
        'Compare the two runs': 'working',
        'Clean the labels': 'working',
        'Plot the loss': 'unread',
        'Quantize the small model': 'waiting',
        'Write the model card': 'read',
        'Speed up the data loader': 'read',
        'Resume from a checkpoint': 'read',
        'Move the cache to the big disk': 'read',
        'Try a lower learning rate': 'read',
        'Find the memory leak': 'read',
      }),
      disk: { free: 1240, total: 2000 },
      memory: { free: 96, total: 128 },
    },
    {
      key: 'nightly',
      host: { id: 3, name: 'nightly-integration-tests.eu-west-2.example.com', address: '10.0.4.35', reach: '10.0.4.35' },
      name: 'nightly-integration-tests.eu-west-2.example.com',
      kind: 'container',
      where: 'Container · 10.0.4.35',
      status: 'connected',
      version: DemoHosts.LATEST,
      projects: [],
      sessions: [],
      disk: { free: 71, total: 128 },
      memory: { free: 5.1, total: 8 },
    },
  ];

  // Every host, as it is while all is well.
  static all() {
    return DemoHosts.HOSTS;
  }

  // host with what an error has stopped: Claude in the sessions it was at work in.
  static stopped(host: DemoHost): DemoHost {
    return { ...host, sessions: host.sessions.map((session) => (session.working || session.unseen ? { ...session, working: false, unseen: false, failed: true } : session)) };
  }

  // host before its update to the latest version.
  static outdated(host: DemoHost): DemoHost {
    return { ...host, version: DemoHosts.OLD, update: DemoHosts.LATEST };
  }

  // A project for each name and folder given.
  private static projects(...given: [name: string, path: string][]): Project[] {
    return given.map(([name, path], index) => ({ id: index + 1, name, path, open: true }));
  }

  // A session for each title, in the state given, in the host's first project.
  private static sessions(states: Record<string, SessionState>): Tab[] {
    return Object.entries(states).map(([title, state], index) => ({
      id: index + 1,
      title,
      projectId: (index % 2) + 1,
      asking: state === 'asking',
      waiting: state === 'waiting' ? { since: 1, answered: false } : undefined,
      working: state === 'working',
      failed: state === 'failed',
      unseen: state === 'unread',
      lastMessageAt: 1,
    }));
  }
}
