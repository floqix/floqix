import { DemoHost, type CheckedPart } from './demo-host/demoHost';
import { DemoWords } from './demoWords';

// What each check of a demo's container or SSH host is called, by where it has got to: the same
// in every option, whether it's the only one shown or one of all.
export class CheckWords {
  static titleOf(host: DemoHost, part: CheckedPart) {
    const state = host.stateOf(part);
    const { words } = host;
    if (part === 'host') return state === 'running' ? words.reaching : state === 'failed' ? words.unreachable : words.reached;
    if (part === 'runner') return CheckWords.ofRunner(host);
    if (part === 'claude-code') return state === 'running' ? 'Checking Claude Code' : 'Claude Code is installed';
    return CheckWords.ofSignIn(host);
  }

  // What came of a check that passed, after its title.
  static detailOf(part: CheckedPart) {
    if (part === 'runner') return `Version ${DemoHost.SERVER_VERSION}`;
    if (part === 'claude-code') return DemoHost.CLAUDE_VERSION;
    return part === 'sign-in' ? DemoHost.ACCOUNT : undefined;
  }

  // Why Claude couldn't sign in, and what to do about it.
  static signInFailure({ words }: DemoHost) {
    return `It can't reach platform.claude.com from ${words.signInFrom}. ${words.signInFix ?? 'Restarting the container undoes changes to its network settings, and keeps everything else in it.'}`;
  }

  private static ofRunner(host: DemoHost) {
    const state = host.stateOf('runner');
    const { runner } = host.words;
    if (state === 'needs') return `${DemoWords.theRunner(host.words)} isn't running`;
    if (state !== 'running') return `${DemoWords.theRunner(host.words)} is running`;
    if (host.activity() === 'restarting') return `Restarting the ${runner}`;
    return host.activity() === 'starting' ? `Starting the ${runner}` : `Checking the ${runner}`;
  }

  private static ofSignIn(host: DemoHost) {
    const state = host.stateOf('sign-in');
    if (state === 'needs') return "Claude's sign-in there no longer works";
    if (state === 'failed') return "Claude couldn't sign in";
    if (state !== 'running') return 'Claude is signed in';
    return host.activity() === 'connecting' ? "Checking Claude's sign-in" : 'Signing Claude in';
  }
}
