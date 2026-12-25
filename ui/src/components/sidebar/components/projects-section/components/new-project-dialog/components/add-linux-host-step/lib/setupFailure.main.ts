// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: why a step of a Linux host's setup failed (its message), in a sentence or two,
// for the user who is setting the host up (see LinuxSetup).

// What came of connecting to run a script, when it's something that can change by itself or
// once the user has run the app's command: the host accepted no connection, so nothing ran
// there; it refused the app's key; the connection failed some other way; or the app logged
// in, but this command's pairing code isn't there.
export type ConnectionFailure = 'no-connection' | 'not-authorized' | 'disconnected' | 'no-code';

export class SetupFailure extends Error {
  // What came of connecting, when that's why it failed.
  readonly connection: ConnectionFailure | undefined;

  constructor(message: string, connection?: ConnectionFailure) {
    super(message);
    this.connection = connection;
  }
}
