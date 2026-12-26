// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what claude answers a message with when it isn't signed in, or its sign-in no
// longer works, such as "Not logged in · Please run /login". That takes a terminal, so on
// a host, where Claude has a sign-in of its own, the chat signs it in instead (see
// ClaudeProblems.inTurn).
export class SignedOutNotice {
  private static readonly WORDS = /please run \/login/i;

  // Whether an error claude ended a turn with (error) is one.
  static matches(error: string) {
    return SignedOutNotice.WORDS.test(error);
  }
}
