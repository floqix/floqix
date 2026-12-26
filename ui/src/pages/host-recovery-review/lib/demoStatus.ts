import type { DemoHost } from './demo-host/demoHost';

// Whether Claude can work on a demo's container or SSH host, the same in every option: the word
// the Hosts page has for it, the colour of its dot (see HostStatusCell), and once something is
// wrong, what the button after it says.
export class DemoStatus {
  static of(host: DemoHost): { words: string; dot: string; fix?: 'Reconnect' | 'Sign in' } {
    switch (host.activity()) {
      case 'connecting':
        return { words: 'Connecting', dot: 'bg-status-quiet' };
      case 'starting':
        return { words: 'Starting', dot: 'bg-status-quiet' };
      case 'restarting':
        return { words: 'Restarting', dot: 'bg-status-quiet' };
      case 'browser':
      case 'finishing':
        return { words: 'Signing in', dot: 'bg-status-quiet' };
      default:
        break;
    }
    if (host.problem() === 'signed-out') return { words: 'Signed out', dot: 'bg-caution', fix: 'Sign in' };
    if (host.problem() !== undefined) return { words: 'Offline', dot: 'bg-destructive', fix: 'Reconnect' };
    return { words: 'Connected', dot: 'bg-success' };
  }
}
