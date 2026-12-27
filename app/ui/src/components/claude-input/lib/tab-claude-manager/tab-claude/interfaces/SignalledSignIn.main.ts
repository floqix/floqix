// Claude's sign-in on a host (see ClaudeSignIn), as what a chat's claude runs into tells it
// (see HostHealthSignals): that the sign-in there has just failed in a chat (signedOut), or
// that Claude has just answered in one, so it's installed and signed in (works).
export interface SignalledSignIn {
  signedOut(): void;
  works(): void;
}
