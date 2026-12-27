// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what a chat's claude (see TabClaude in tabClaude.main.ts) runs into that says
// something of how the host it runs on is, the local machine too, told to what watches that
// host (HostHealthMonitor). When something goes wrong that can be the host's doing, the host
// checks itself at once, so that you find it unhealthy if it is, and again once Claude answers.
// What went wrong doesn't decide it, as it's often something else: but for a refused sign-in,
// which the host's own checks can't find out. Claude's sign-in there (see ClaudeSignIn) is told
// of that too, for the Hosts page, which shows how it stands.
import type { SignalledMonitor } from './interfaces/SignalledMonitor.main.ts';
import type { SignalledSignIn } from './interfaces/SignalledSignIn.main.ts';

// What watches a host where the app doesn't watch it, which takes the signals and does nothing.
class UnwatchedHost implements SignalledMonitor {
  checkNow() {}
  signInRefused() {}
  signInWorks() {}
}

// Claude's sign-in on a host that has none, as the local machine, which takes the signals and
// does nothing.
class NoSignIn implements SignalledSignIn {
  signedOut() {}
  works() {}
}

export class HostHealthSignals {
  // What the signals go to where the app doesn't watch the host, and where it has no sign-in.
  static readonly UNWATCHED: SignalledMonitor = new UnwatchedHost();
  static readonly NO_SIGN_IN: SignalledSignIn = new NoSignIn();

  // The errors that say that the account, or the credentials, that claude uses on the host
  // aren't accepted, or can't be used at all, as the Claude Agent SDK names them
  // (SDKAssistantMessageError).
  private static readonly REFUSALS = ['authentication_failed', 'oauth_org_not_allowed', 'account_on_hold', 'cloud_credential_error'];

  private readonly monitor: () => SignalledMonitor;
  private readonly signIn: () => SignalledSignIn;
  // Whether nothing came from the API for a request of claude's, in the turn it works on now,
  // and Claude hasn't answered since.
  private unanswered = false;

  // monitor gives what watches the host now, or UNWATCHED while nothing does, and signIn
  // Claude's sign-in there, or NO_SIGN_IN, as on the local machine, which has none.
  constructor(monitor: () => SignalledMonitor, signIn: () => SignalledSignIn) {
    this.monitor = monitor;
    this.signIn = signIn;
  }

  // Nothing has come from the API for a request of claude's, as when the host has no network,
  // and claude is to send it again. It does so for minutes before the turn fails, so the first
  // time has the host checked already.
  requestUnanswered() {
    if (this.unanswered) return;
    this.unanswered = true;
    this.monitor().checkNow();
  }

  // The API has answered a request of claude's with error, and claude is to send it again:
  // attempt says which retry of it this is, from 1. claude can go on for minutes before the turn
  // fails, so a refused sign-in counts from the second on. The first is often no more than a
  // token that has expired, which claude renews before it sends the request again. Any other
  // error, such as the API being overloaded, isn't the host's doing.
  requestRejected(attempt: number, error?: string) {
    if (attempt > 1) this.tellRefusal(error);
  }

  // A request of claude's to the API has failed for good, with error.
  requestFailed(error: string) {
    this.tellRefusal(error);
  }

  // Claude has written a message, so its sign-in there works. When nothing came from the API
  // before it, whatever that was has been put right, so the host is checked again.
  claudeWrote() {
    this.monitor().signInWorks();
    this.signIn().works();
    if (!this.unanswered) return;
    this.unanswered = false;
    this.monitor().checkNow();
  }

  // claude has ended a turn, which failed if it ended in an error that isn't your stopping it.
  turnEnded(failed: boolean) {
    this.unanswered = false;
    if (failed) this.monitor().checkNow();
  }

  // claude couldn't start, or has exited by itself.
  claudeExited() {
    this.monitor().checkNow();
  }

  // Says that claude's sign-in there is refused, if that's what error says.
  private tellRefusal(error?: string) {
    if (error === undefined || !HostHealthSignals.REFUSALS.includes(error)) return;
    this.monitor().signInRefused();
    this.signIn().signedOut();
  }
}
