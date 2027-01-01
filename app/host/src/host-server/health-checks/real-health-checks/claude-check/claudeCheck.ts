// Whether claude would work on this host, as far as can be told without sending Claude a
// message: it's installed, it says it's signed in, and this host can connect to the server it
// uses. It can't tell whether that server accepts the sign-in: a chat finds that out, and so
// does the app, as it asks a claude here (see "Signing Claude in" in app/host/CLAUDE.md).
import type { ClaudeProgram } from '../../../../protocol/interfaces/ClaudeProgram.ts';
import type { ApiCheckResult } from '../../../../protocol/interfaces/ApiCheckResult.ts';
import type { HealthCheckResult } from '../../../../protocol/interfaces/HealthCheckResult.ts';
import { ApiEndpoint } from './apiEndpoint.ts';
import type { AuthStatus } from '../authStatus.ts';
import { HealthCheck } from '../healthCheck.ts';

export class ClaudeCheck extends HealthCheck {
  private readonly authStatus: AuthStatus;
  private readonly given?: ClaudeProgram;

  // Checks the claude that authStatus asks, or the one that the app gives (given).
  constructor(authStatus: AuthStatus, given?: ClaudeProgram) {
    super();
    this.authStatus = authStatus;
    this.given = given;
  }

  // Each of the three needs the one before it: only a claude that answers can say whether it's
  // signed in, and only one that's signed in says which server it uses.
  async run(): Promise<HealthCheckResult[]> {
    let status;
    try {
      status = await this.authStatus.read(this.given);
    } catch (error) {
      return [ClaudeCheck.notAnswering(error)];
    }
    if (status === undefined) return [{ check: 'claude-code' }, { check: 'sign-in', problem: 'signed-out', why: "claude isn't signed in" }];
    return [{ check: 'claude-code' }, { check: 'sign-in' }, ...(await ClaudeCheck.connecting(ApiEndpoint.namedIn(status)))];
  }

  // What error, with which asking claude failed, says of Claude Code here.
  private static notAnswering(error: unknown): HealthCheckResult {
    const missing = HealthCheck.codeOf(error) === 'ENOENT';
    return { check: 'claude-code', problem: missing ? 'not-installed' : 'not-working', why: missing ? "Claude Code isn't installed" : HealthCheck.whyOf(error) };
  }

  // Whether this host can connect to endpoint, or nothing when there's none to try.
  private static async connecting(endpoint?: ApiEndpoint): Promise<ApiCheckResult[]> {
    if (!endpoint) return [];
    const { hostname } = endpoint;
    try {
      await endpoint.connect();
      return [{ check: 'api', hostname }];
    } catch (error) {
      return [{ check: 'api', hostname, problem: 'no-connection', why: HealthCheck.whyOf(error) }];
    }
  }
}
