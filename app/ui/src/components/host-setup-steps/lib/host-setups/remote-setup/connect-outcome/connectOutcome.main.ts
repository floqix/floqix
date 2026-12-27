// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how an attempt at connecting to the host server on a remote host ended: one that
// pairs with it (PairingAttempt), or reconnects to one the app has already
// (ReconnectAttempt), or either as RemoteHost goes on from it. Each way it can end is a class
// that extends this one, and RemoteSetup tells them apart by their class.
export abstract class ConnectOutcome {}
