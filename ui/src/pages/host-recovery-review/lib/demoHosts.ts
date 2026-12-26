import type { AppKeyResult, Tab } from '@/lib/bridge';
import type { DemoHost } from './DemoHost';

// The containers and the SSH host on the demo's Hosts page, each with something else wrong, so
// that the page can be seen to say the same of them all, and Reconnect to deal with each.
export class DemoHosts {
  static readonly ALL: DemoHost[] = [
    {
      id: 1,
      name: 'build-box',
      kind: 'container',
      where: 'Container',
      fault: 'sign-in-rejected',
      wrong: "Anthropic rejected Claude's sign-in there, as it did on yours.",
      sessions: DemoHosts.sessions(3, { working: true }),
    },
    {
      id: 2,
      name: 'web-01',
      kind: 'container',
      where: 'Container',
      fault: 'stopped',
      wrong: 'Its container stopped.',
      sessions: DemoHosts.sessions(2),
    },
    {
      id: 3,
      name: 'gpu-01',
      kind: 'ssh-host',
      where: 'SSH host · dev@gpu-01',
      fault: 'stopped',
      wrong: 'Its host server stopped.',
      sessions: DemoHosts.sessions(4),
    },
    {
      id: 4,
      name: 'localhost',
      kind: 'container',
      where: 'Container',
      fault: 'stopped',
      wrong: 'The container on your local machine stopped.',
      sessions: DemoHosts.sessions(2),
    },
  ];

  // The app's public key, as long as a real one, in the commands the demo shows. Its dashes
  // keep it from being a key at all, so the host server refuses it, should anyone run one.
  static readonly APP_KEY: AppKeyResult = { key: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI-made-up-for-this-demo-so-no-host-accepts-it floqix-app' };

  // The host at address, or undefined when there's none there.
  static at(address: string) {
    return DemoHosts.ALL.find((host) => host.name === address.trim().toLowerCase());
  }

  // count sessions, each in the state given.
  private static sessions(count: number, state: Partial<Tab> = {}): Tab[] {
    return Array.from({ length: count }, (_, index) => ({ id: index + 1, title: `Session ${index + 1}`, projectId: 1, lastMessageAt: 1, ...state }));
  }
}
