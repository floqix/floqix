// What watches a host, as a chat's claude tells it what it runs into (see HostHealthSignals):
// HostHealthMonitor, or nothing where the app doesn't watch the host.
export interface SignalledMonitor {
  checkNow(): void;
  signInRefused(): void;
  signInWorks(): void;
}
