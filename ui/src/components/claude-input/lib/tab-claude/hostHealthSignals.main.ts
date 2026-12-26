// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what a chat's claude (see TabClaude in tabClaude.main.ts) runs into that says
// something of how the host it runs on is, the local machine too, told to what watches that
// host (HostHealthMonitor). Each time something goes wrong, the host checks itself at once, so
// that you find it unhealthy if it's the host's doing. What went wrong doesn't decide that, as
// it's often something else, such as Anthropic's servers being busy: but for a refused sign-in,
// which only a chat finds out.
import type { HostHealthMonitor } from '../../../../lib/host-health-monitor/hostHealthMonitor.main.ts';

export class HostHealthSignals {
  // The errors that say that the account, or the credentials, that claude uses on the host
  // aren't accepted, or can't be used at all, as the Claude Agent SDK names them
  // (SDKAssistantMessageError).
  private static readonly REFUSALS = ['authentication_failed', 'oauth_org_not_allowed', 'account_on_hold', 'cloud_credential_error'];

  private readonly monitor: () => HostHealthMonitor | undefined;
  // Whether claude has sent a request again in the turn it works on now.
  private retried = false;

  // monitor gives what watches the host now, while anything does.
  constructor(monitor: () => HostHealthMonitor | undefined) {
    this.monitor = monitor;
  }

  // A request of claude's to the API has failed, and claude is to send it again. It does so for
  // minutes before the turn fails, so the first in each turn has the host checked already.
  requestRetried() {
    if (this.retried) return;
    this.retried = true;
    this.monitor()?.checkNow();
  }

  // A request of claude's to the API has failed for good, with error.
  requestFailed(error: string) {
    if (HostHealthSignals.REFUSALS.includes(error)) this.monitor()?.signInRefused();
  }

  // Claude has written a message, so its sign-in there works.
  claudeWrote() {
    this.monitor()?.signInWorks();
  }

  // claude has ended a turn, which failed if it ended in an error that isn't your stopping it.
  turnEnded(failed: boolean) {
    this.retried = false;
    if (failed) this.monitor()?.checkNow();
  }

  // claude couldn't start, or has exited by itself.
  claudeExited() {
    this.monitor()?.checkNow();
  }
}
