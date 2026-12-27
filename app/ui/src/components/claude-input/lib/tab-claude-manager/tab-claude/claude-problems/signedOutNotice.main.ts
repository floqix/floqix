// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what claude answers a message with when it isn't signed in, such as "Not logged
// in · Please run /login", or its sign-in no longer works, such as "Failed to authenticate:
// OAuth session expired and could not be refreshed". Signing in as it says takes a terminal,
// so on a host, where Claude has a sign-in of its own, the chat signs it in instead (see
// ClaudeProblems.inTurn).
export class SignedOutNotice {
  private static readonly WORDS = /please run \/login|^failed to authenticate\b/i;
  // What claude says of a token in its environment that no longer works. It uses that in place
  // of a sign-in, so signing it in wouldn't help, and only its own words say what would.
  private static readonly TOKEN = /set CLAUDE_CODE_OAUTH_TOKEN to a new token/i;

  // Whether an error claude ended a turn with (error) is one.
  static matches(error: string) {
    return SignedOutNotice.WORDS.test(error) && !SignedOutNotice.TOKEN.test(error);
  }
}
