import type { DemoHost } from './demoHost';

// Whether Claude can work on a demo's host, in the words the Hosts page has for it and the
// colour of its dot, the same in every option (see HostStatusCell).
export class DemoStatus {
  static of(host: DemoHost): { words: string; dot: string } {
    switch (host.activity()) {
      case 'connecting':
        return { words: 'Connecting', dot: 'bg-status-quiet' };
      case 'starting':
        return { words: 'Starting', dot: 'bg-status-quiet' };
      case 'restarting':
        return { words: 'Restarting', dot: 'bg-status-quiet' };
      case 'installing':
        return { words: 'Installing', dot: 'bg-status-quiet' };
      case 'browser':
      case 'finishing':
        return { words: 'Signing in', dot: 'bg-status-quiet' };
      default:
        break;
    }
    if (host.problem() === 'signed-out') return { words: 'Signed out', dot: 'bg-caution' };
    if (host.problem() !== undefined) return { words: 'Offline', dot: 'bg-destructive' };
    return { words: 'Connected', dot: 'bg-success' };
  }
}
