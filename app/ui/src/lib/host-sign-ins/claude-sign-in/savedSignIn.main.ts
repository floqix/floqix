// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the sign-in that claude has saved on a host. claude there says whether it has one
// (state), and has Anthropic say whether it accepts it (isAccepted), neither of which calls the
// model.
//
// claude says that it's signed in for as long as it has a sign-in, also once Anthropic has
// rejected it, as it finds that out only by using it. So claude there is asked how much of the
// account's plan is used, as its /usage command does, which it asks Anthropic with the sign-in.
//
// claude 2.1.357 gives the plan's limits only when Anthropic accepts the sign-in. It gives
// none, without saying why, when Anthropic rejects it, when the host can't reach Anthropic,
// and for a token or an API key in its environment, which it knows no plan of. A rejected
// sign-in it can't renew it removes, so it says it's signed out from then on, but one with
// nothing to renew it with, it keeps.
import type { SignInState } from '../../bridge.ts';
import { ClaudeCliProvider } from '../../claude-cli/claudeCliProvider.main.ts';
import { ClaudeClient } from '../../claude-client/claudeClient.main.ts';
import type { HostClient } from '../../host-clients/host-client/hostClient.main.ts';

export class SavedSignIn {
  // What the claude that asks Anthropic starts with: none of the user's hooks, plugins or MCP
  // servers, and keeping no session.
  private static readonly ARGS = [...ClaudeClient.ARGS, '--no-session-persistence', '--strict-mcp-config', '--setting-sources', ''];

  // How long the app waits for what Anthropic says, in ms, which takes about a second.
  private static readonly ANSWER_MS = 10_000;

  // The app's client of the host.
  private readonly client: HostClient;

  constructor(client: HostClient) {
    this.client = client;
  }

  // Whether claude has one, as it says when asked (`claude auth status`), as the state of
  // signing it in, once the app can reach the host: with the account's email address when claude
  // names one, which it doesn't for a token or an API key, or with why it couldn't be asked; or
  // that Claude Code isn't installed there, so there's no claude to ask.
  async state(): Promise<SignInState> {
    try {
      return SavedSignIn.stateIn(await this.printed());
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return { step: 'not-installed' };
      const why = error instanceof Error ? error.message : String(error);
      return { step: 'signed-out', problem: `Couldn't ask claude there whether it's signed in: ${why}`, unanswered: true };
    }
  }

  // Whether Anthropic accepts it: false when it rejects it, and when that can't be told.
  // claude's input ends with the request, so it exits by itself once it has answered, and is
  // never stopped before, not even as the app quits, as it could be renewing the sign-in, which
  // would be lost.
  async isAccepted() {
    const cli = ClaudeCliProvider.forSignIn(this.client, 'usage', SavedSignIn.ARGS);
    cli.setOutlivesApp(true);
    const limits = new ClaudeClient(cli).planLimits();
    cli.end();
    const late = Promise.withResolvers<undefined>();
    const timer = setTimeout(() => late.resolve(undefined), SavedSignIn.ANSWER_MS);
    const given = await Promise.race([limits, late.promise]);
    clearTimeout(timer);
    return Boolean(given);
  }

  // What claude there prints, once it has ended, or what it said when it printed nothing,
  // as one that can't be asked does.
  private printed() {
    return new Promise<string>((resolve, reject) => {
      const claude = ClaudeCliProvider.forSignIn(this.client, 'authstatus', ['auth', 'status']);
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
