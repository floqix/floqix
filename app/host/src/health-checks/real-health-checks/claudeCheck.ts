// Whether claude would work on this host, as far as can be told without sending Claude a
// message: it's installed, it says it's signed in, and this host can connect to the server it
// uses. It can't tell whether that server accepts the sign-in: a chat finds that out, and so
// does the app, as it asks a claude here (see "Signing Claude in" in app/host/CLAUDE.md).
import type { ClaudeProgram } from '../../interfaces/ClaudeProgram.ts';
import { ApiEndpoint } from './apiEndpoint.ts';
import type { AuthStatus } from './authStatus.ts';
import { HealthCheck } from './healthCheck.ts';

export class ClaudeCheck extends HealthCheck {
  protected readonly name = 'claude';

  private readonly authStatus: AuthStatus;
  private readonly given: ClaudeProgram | undefined;

  // Checks the claude that authStatus asks, or the one that the app gives (given).
  constructor(authStatus: AuthStatus, given?: ClaudeProgram) {
    super();
    this.authStatus = authStatus;
    this.given = given;
  }

  protected async run() {
    await ApiEndpoint.namedIn(await this.authStatus.read(this.given))?.connect();
  }
}
