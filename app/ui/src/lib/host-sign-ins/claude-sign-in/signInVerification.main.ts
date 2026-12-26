// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: whether Anthropic accepts the sign-in that claude has on a host, without calling
// the model. claude says that it's signed in for as long as it has a sign-in (see
// AuthStatus), also once Anthropic has rejected it, as it finds that out only by using it.
// So claude there is asked how much of the account's plan is used, as its /usage command
// does, which it asks Anthropic with the sign-in.
//
// claude 2.1.357 gives the plan's limits only when Anthropic accepts the sign-in. It gives
// none, without saying why, when Anthropic rejects it, when the host can't reach Anthropic,
// and for a token or an API key in its environment, which it knows no plan of. A rejected
// sign-in it can't renew it removes, so it says it's signed out from then on, but one with
// nothing to renew it with, it keeps.
import { ClaudeClient } from '../../claude-client/claudeClient.main.ts';
import type { HostClient } from '../../host-clients/host-client/hostClient.main.ts';

export class SignInVerification {
  // What claude there starts with: none of the user's hooks, plugins or MCP servers, and keeping
  // no session.
  private static readonly ARGS = [...ClaudeClient.ARGS, '--no-session-persistence', '--strict-mcp-config', '--setting-sources', ''];

  // How long the app waits for claude's answer, in ms, which takes about a second.
  private static readonly ANSWER_MS = 10_000;

  // Whether Anthropic accepts the sign-in that claude has on the host of client: false when
  // it rejects it, and when that can't be told. claude's input ends with the
  // request, so it exits by itself once it has answered, and is never stopped before, not even
  // as the app quits, as it could be renewing the sign-in, which would be lost.
  static async isAccepted(client: HostClient) {
    const cli = client.startClaude('usage', SignInVerification.ARGS);
    cli.setOutlivesApp(true);
    const limits = new ClaudeClient(cli).planLimits();
    cli.end();
    const late = Promise.withResolvers<undefined>();
    const timer = setTimeout(() => late.resolve(undefined), SignInVerification.ANSWER_MS);
    const given = await Promise.race([limits, late.promise]);
    clearTimeout(timer);
    return Boolean(given);
  }
}
