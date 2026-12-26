import { DemoHost } from './demoHost';
import { DemoWords } from './demoWords';
import { ErrorWords } from './errorWords';

// The repairs the Repair menu offers.
export type Repair = 'reconnect' | 'sign-in' | 'restart' | 'reinstall' | 'continue';

// What came of the last repair you picked from the Repair menu, in a line, as the menu itself
// says nothing about what's wrong.
export class RepairOutcome {
  static of(host: DemoHost, last: Repair | undefined): { words: string; failed: boolean } | undefined {
    const { name, runner, unreachableRaw } = host.words;
    switch (host.activity()) {
      case 'connecting':
        return RepairOutcome.said(`Reconnecting to ${name}…`);
      case 'starting':
      case 'restarting':
        return RepairOutcome.said(`Restarting the ${runner}…`);
      case 'installing':
        return RepairOutcome.said('Installing Claude Code again…');
      case 'browser':
        return RepairOutcome.said('Waiting for your browser…');
      case 'finishing':
        return RepairOutcome.said('Signing Claude in…');
      default:
        break;
    }
    const problem = host.problem();
    if (last === 'reconnect') {
      if (problem === 'unreachable') return RepairOutcome.failed(`Couldn't reconnect: ${unreachableRaw}.`);
      if (problem === 'stopped') return RepairOutcome.failed(`Couldn't reconnect: ${host.words.startCommand === undefined ? 'the container' : name} refused the connection.`);
      return RepairOutcome.said(`Reconnected to ${name}.`);
    }
    if (last === 'sign-in') return host.signInFailed() ? RepairOutcome.failed(`Claude couldn't sign in. ${ErrorWords.ofSignIn(host.words)}`) : RepairOutcome.said(`Claude is signed in as ${DemoHost.ACCOUNT}.`);
    if (last === 'restart' && problem !== 'stopped' && problem !== 'unreachable') return RepairOutcome.said(`${DemoWords.theRunner(host.words)} has restarted.`);
    if (last === 'reinstall') return RepairOutcome.said(`Claude Code ${DemoHost.CLAUDE_VERSION} is installed.`);
    return undefined;
  }

  private static said(words: string) {
    return { words, failed: false };
  }

  private static failed(words: string) {
    return { words, failed: true };
  }
}
