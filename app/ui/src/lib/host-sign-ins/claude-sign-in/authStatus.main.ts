// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: whether Claude is signed in on a host, as claude there says when asked
// (`claude auth status`), without calling the model. It asks no one else, so whether
// Anthropic accepts the sign-in is SignInVerification's to find out.
import type { SignInState } from '../../bridge.ts';
import type { HostClient } from '../../host-clients/host-client/hostClient.main.ts';

export class AuthStatus {
  // Whether Claude is signed in on the host of client, as a sign-in's state, once the app can
  // reach it: with the account's email address when claude names one, which it
  // doesn't for a token or an API key, or with why it couldn't be asked; or that Claude Code
  // isn't installed there, so there's no claude to ask.
  static async on(client: HostClient): Promise<SignInState> {
    try {
      return AuthStatus.stateIn(await AuthStatus.printed(client));
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return { step: 'not-installed' };
      const why = error instanceof Error ? error.message : String(error);
      return { step: 'signed-out', problem: `Couldn't ask claude there whether it's signed in: ${why}`, unanswered: true };
    }
  }

  // What claude there prints, once it has ended, or what it said when it printed nothing,
  // as one that can't be asked does.
  private static printed(client: HostClient) {
    return new Promise<string>((resolve, reject) => {
      const claude = client.startClaude('authstatus', ['auth', 'status']);
      let printed = '';
      let errors = '';
      claude.on('stdout', (text) => (printed += text));
      claude.on('stderr', (text) => (errors += text));
      claude.on('error', reject);
      claude.on('close', () => (printed.trim() ? resolve(printed) : reject(new Error(errors.trim() || 'it said nothing.'))));
    });
  }

  // The state in what claude printed (printed), a JSON object with loggedIn and, for an
  // account, its email.
  private static stateIn(printed: string): SignInState {
    const status: unknown = JSON.parse(printed);
    const signedIn = typeof status === 'object' && status !== null && 'loggedIn' in status && status.loggedIn === true;
    if (!signedIn) return { step: 'signed-out' };
    return 'email' in status && typeof status.email === 'string' ? { step: 'signed-in', account: status.email } : { step: 'signed-in' };
  }
}
