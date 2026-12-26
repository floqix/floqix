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
import { HostClaudeCli } from '../../host-clients/host-client/host-claude-cli/hostClaudeCli.main.ts';
import type { HostConnection } from '../../host-clients/host-client/host-connection/hostConnection.main.ts';
import { JsonLines } from '../../jsonLines.main.ts';
import type { UsageAnswer } from './UsageAnswer.main.ts';

export class SignInVerification {
  // What claude there starts with: to take the app's request as a chat's claude takes one,
  // but with none of the user's hooks, plugins or MCP servers, and keeping no session.
  private static readonly ARGS = [
    '-p',
    '--input-format', 'stream-json',
    '--output-format', 'stream-json',
    '--verbose',
    '--no-session-persistence',
    '--strict-mcp-config',
    '--setting-sources', '',
  ];

  // The app's request, without what claude would work out of its sessions' history.
  private static readonly REQUEST = { type: 'control_request', request_id: 'floqix-usage', request: { subtype: 'get_usage', skip_behaviors: true } };

  // How long the app waits for claude's answer, in ms, which takes about a second.
  private static readonly ANSWER_MS = 10_000;

  // Whether Anthropic accepts the sign-in that claude has on the host connection reaches:
  // false when it rejects it, and when that can't be told. claude's input ends with the
  // request, so it exits by itself once it has answered, and is never stopped before, not even
  // as the app quits, as it could be renewing the sign-in, which would be lost.
  static isAccepted(connection: HostConnection) {
    const accepted = Promise.withResolvers<boolean>();
    const late = setTimeout(() => accepted.resolve(false), SignInVerification.ANSWER_MS);
    const claude = new HostClaudeCli(connection, connection.newProcessName('usage'), SignInVerification.ARGS, HostClaudeCli.folderOn(connection.host));
    claude.setOutlivesApp(true);
    const printed = new JsonLines<UsageAnswer>();
    claude.on('stdout', (text) => {
      for (const line of printed.read(text)) {
        if (line.type === 'control_response') accepted.resolve(Boolean(line.response?.response?.rate_limits));
      }
    });
    claude.on('error', () => accepted.resolve(false));
    claude.on('close', () => accepted.resolve(false));
    claude.write(`${JSON.stringify(SignInVerification.REQUEST)}\n`);
    claude.end();
    return accepted.promise.finally(() => clearTimeout(late));
  }
}
