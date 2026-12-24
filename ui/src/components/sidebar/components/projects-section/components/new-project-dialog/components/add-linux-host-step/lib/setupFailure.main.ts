// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: why a step of a Linux host's setup failed (its message), in a sentence or two,
// for the user who is setting the host up (see LinuxSetup).
export class SetupFailure extends Error {
  // Whether the host accepted no connection from the app, so that nothing ran there, and it can
  // try again.
  readonly couldNotConnect: boolean;

  constructor(message: string, couldNotConnect = false) {
    super(message);
    this.couldNotConnect = couldNotConnect;
  }
}
