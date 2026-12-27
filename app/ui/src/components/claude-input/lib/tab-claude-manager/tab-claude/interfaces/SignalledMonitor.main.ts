// What watches a host (see HostHealthMonitor), as what a chat's claude runs into tells it
// (see HostHealthSignals): to have the host check itself now (checkNow), and that a chat
// there was just refused its sign-in (signInRefused), or that Claude has just answered in
// one, so a refusal from before no longer holds (signInWorks).
export interface SignalledMonitor {
  checkNow(): void;
  signInRefused(): void;
  signInWorks(): void;
}
