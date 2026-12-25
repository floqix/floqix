// The signals that tell the host server to stop, docker stop's SIGTERM and Ctrl+C's SIGINT,
// and what it does on them (see ServeCommandHandler): it stops once, on the first, and ends
// when it has stopped. The app stops its local backend by a request instead (see
// StopRequestHandler), as Windows has no signal that a program can act on before it ends.
export class StopSignals {
  private readonly stop: (signal: NodeJS.Signals) => Promise<void>;
  // Set on the first signal, after which another does nothing, as the server is stopping
  // already.
  private stopping = false;

  private constructor(stop: (signal: NodeJS.Signals) => Promise<void>) {
    this.stop = stop;
  }

  // Calls stop, with the signal's name, the first time the server is told to stop, and ends
  // the program once what stop returns has resolved.
  static onStop(stop: (signal: NodeJS.Signals) => Promise<void>) {
    const signals = new StopSignals(stop);
    process.on('SIGTERM', signals.receive);
    process.on('SIGINT', signals.receive);
  }

  // Has the server stop, as SIGTERM does.
  static stop() {
    process.emit('SIGTERM', 'SIGTERM');
  }

  private readonly receive = (signal: NodeJS.Signals) => {
    if (this.stopping) return;
    this.stopping = true;
    void this.stop(signal).then(() => process.exit(0));
  };
}
