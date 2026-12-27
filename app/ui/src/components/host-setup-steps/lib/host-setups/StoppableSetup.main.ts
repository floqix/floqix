// A setup of a host that runs until it ends (run), or until it's stopped (stop), whatever
// states it tells as it goes: what every HostSetup is, such as LocalSetup and RemoteSetup,
// for SetupUnderWay, which keeps one at a time.
export interface StoppableSetup {
  run(): Promise<void>;
  stop(): void;
}
