// Claude's sign-in on a host, as a chat's claude tells it what it runs into (see
// HostHealthSignals): ClaudeSignIn, or nothing where the host has none, as the local machine.
export interface SignalledSignIn {
  signedOut(): void;
  works(): void;
}
