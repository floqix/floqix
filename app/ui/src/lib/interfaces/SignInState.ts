// Where signing Claude in on a host has got to, with Claude Code installed there first, as a
// new container comes without it (see ClaudeSignIn in claudeSignIn.main.ts), at a step:
// - 'checking': claude there is being asked whether it's signed in.
// - 'not-installed': there's no claude there to ask, as Claude Code isn't installed, with why
//   the last attempt to install it failed (problem), and the stage it failed at (failedAt, see
//   InstallStage).
// - 'installing': Claude Code's installer is running there, at stage (see InstallStage).
// - 'signed-out': it isn't signed in, with why the last attempt to sign it in failed
//   (problem); or claude there couldn't say whether it is (unanswered), with why (problem),
//   which counts as signed out.
// - 'opening': claude's sign-in is starting there, and its page is about to open.
// - 'browser': its page is open in your browser, which comes back to the app by itself.
// - 'code': its page is open in your browser, and shows a code for you to give the app,
//   with what claude says is wrong with the last one you gave (problem).
// - 'finishing': the browser has come back, or claude has the code, and it's signing in.
// - 'signed-in': it's signed in, with the account's email address, when claude names one
//   (account), which it doesn't for a token or an API key.
// The steps differ only by a field or two, which what reads them reads by step, so they're one
// interface rather than one each.
export interface SignInState {
  step: string;
  problem?: string;
  failedAt?: string;
  stage?: string;
  unanswered?: boolean;
  account?: string;
}
