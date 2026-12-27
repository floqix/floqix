// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what a chat's claude (see TabClaude in tabClaude.main.ts) runs into that says
// something of how the host it runs on is, the local machine too, told to what watches that
// host (HostHealthMonitor). When something goes wrong that can be the host's doing, the host
// checks itself at once, so that you find it unhealthy if it is, and again once Claude answers.
// What went wrong doesn't decide it, as it's often something else: but for a refused sign-in,
// which the host's own checks can't find out. Claude's sign-in there (see ClaudeSignIn) is told
// of that too, for the Hosts page, which shows how it stands.
import type { HostHealthMonitor } from '../../../../../lib/host-healths/host-health-monitor/hostHealthMonitor.main.ts';
import type { ClaudeSignIn } from '../../../../../lib/host-sign-ins/claude-sign-in/claudeSignIn.main.ts';

// What the signals go to: what watches the host, and Claude's sign-in there.
export type SignalledMonitor = Pick<HostHealthMonitor, 'checkNow' | 'signInRefused' | 'signInWorks'>;
export type SignalledSignIn = Pick<ClaudeSignIn, 'signedOut' | 'works'>;

export class HostHealthSignals {
  // The errors that say that the account, or the credentials, that claude uses on the host
  // aren't accepted, or can't be used at all, as the Claude Agent SDK names them
  // (SDKAssistantMessageError).
  private static readonly REFUSALS = ['authentication_failed', 'oauth_org_not_allowed', 'account_on_hold', 'cloud_credential_error'];

  private readonly monitor: () => SignalledMonitor | undefined;
  private readonly signIn: () => SignalledSignIn | undefined;
  // Whether nothing came from the API for a request of claude's, in the turn it works on now,
  // and Claude hasn't answered since.
  private unanswered = false;

  // monitor gives what watches the host now, while anything does, and signIn Claude's sign-in
  // there, which the local machine has none of.
  constructor(monitor: () => SignalledMonitor | undefined, signIn: () => SignalledSignIn | undefined) {
    this.monitor = monitor;
    this.signIn = signIn;
  }

  // Nothing has come from the API for a request of claude's, as when the host has no network,
  // and claude is to send it again. It does so for minutes before the turn fails, so the first
  // time has the host checked already.
  requestUnanswered() {
    if (this.unanswered) return;
    this.unanswered = true;
    this.monitor()?.checkNow();
  }

  // The API has answered a request of claude's with error, and claude is to send it again:
  // attempt says which retry of it this is, from 1. claude can go on for minutes before the turn
  // fails, so a refused sign-in counts from the second on. The first is often no more than a
  // token that has expired, which claude renews before it sends the request again. Any other
  // error, such as the API being overloaded, isn't the host's doing.
  requestRejected(error: string | undefined, attempt: number) {
    if (attempt > 1) this.tellRefusal(error);
  }

  // A request of claude's to the API has failed for good, with error.
  requestFailed(error: string) {
    this.tellRefusal(error);
  }

  // Claude has written a message, so its sign-in there works. When nothing came from the API
  // before it, whatever that was has been put right, so the host is checked again.
  claudeWrote() {
    this.monitor()?.signInWorks();
    this.signIn()?.works();
    if (!this.unanswered) return;
    this.unanswered = false;
    this.monitor()?.checkNow();
  }

  // claude has ended a turn, which failed if it ended in an error that isn't your stopping it.
  turnEnded(failed: boolean) {
    this.unanswered = false;
    if (failed) this.monitor()?.checkNow();
  }

  // claude couldn't start, or has exited by itself.
  claudeExited() {
    this.monitor()?.checkNow();
  }

  // Says that claude's sign-in there is refused, if that's what error says.
  private tellRefusal(error: string | undefined) {
    if (error === undefined || !HostHealthSignals.REFUSALS.includes(error)) return;
    this.monitor()?.signInRefused();
    this.signIn()?.signedOut();
  }
}
