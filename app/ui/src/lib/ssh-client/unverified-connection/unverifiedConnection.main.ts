// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the base class of an SSH connection to a server that the app has no host key for
// yet, so it can't tell that it reached the right one (see SshClient.connectUnverified). It
// trusts the host key it's shown, so that whoever asked for the connection can check that key
// (hostKey) before the app trusts it from then on (see SshClient.trust). It has to be closed
// (close). The real one, which the app's real SSH client opens (RealUnverifiedConnection),
// runs the system's ssh, and the tests have a mock of it (MockUnverifiedConnection).
import type { ConnectCommand } from '../../hostServerConnection.main.ts';

export abstract class UnverifiedConnection {
  // What joins the app to what its key is authorized to run there, started.
  abstract readonly command: ConnectCommand;

  // The host key it was shown, as "ssh-ed25519 AAAA…", or '' when it wasn't shown one, or it
  // can't be read.
  abstract hostKey(): string;

  // Everything ssh said of how it went, once it has ended, which says why it couldn't log in
  // (see SshClient.refusedKey).
  abstract whatItSaid(): Promise<string>;

  // Ends it, if it hasn't ended, and forgets the host key it was shown.
  abstract close(): Promise<void>;
}
