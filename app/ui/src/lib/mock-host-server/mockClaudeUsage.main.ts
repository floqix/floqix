// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a mock of a claude on a host that's asked how much of the account's plan is used
// (see SignInVerification), which it asks Anthropic with its sign-in. It answers as claude
// 2.1.357 did in December 2026, but for the figures, which are made up: with the plan's limits
// when Anthropic accepts the sign-in, and otherwise without them.
import { JsonLines } from '../jsonLines.main.ts';
import { MockHostClaude } from './mockHostClaude.main.ts';

// A control request of the app's, by its ID.
type UsageRequest = { request_id?: string };

export class MockClaudeUsage extends MockHostClaude {
  // The plan's limits, as Anthropic gives them.
  private static readonly LIMITS = { five_hour: { utilization: 12, resets_at: null }, seven_day: { utilization: 5, resets_at: null } };

  private readonly requests = new JsonLines<UsageRequest>();

  // Whether it mocks a claude started with args: a chat's claude keeps its session.
  static takes(args: string[]) {
    return args.includes('--no-session-persistence');
  }

  // It does nothing until the app writes it a request.
  start() {}

  write(text: string) {
    for (const { request_id } of this.requests.read(text)) {
      const accepted = !this.host.noInternet && this.host.account.use();
      const response = { subscription_type: 'max', rate_limits_available: true, rate_limits: accepted ? MockClaudeUsage.LIMITS : null };
      this.tell({ type: 'stdout', data: `${JSON.stringify({ type: 'control_response', response: { subtype: 'success', request_id, response } })}\n` });
    }
  }
}
