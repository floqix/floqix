// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the app finds at a host's address and port (see PortProbe): something that
// accepts connections there (OpenPort); the host, with nothing listening on that port
// (ClosedPort); no answer at all (NoAnswer); or that its hostname doesn't resolve
// (UnresolvedHostname). Each is a class that extends this one.
import type { RemoteSetupState } from '../../../../../../lib/bridge.ts';

export abstract class PortAnswer {
  // Whether something accepts connections there, so the setup can go on to connect to it.
  isOpen() {
    return false;
  }

  // What the setup says it found there, while it goes on looking (see RemoteSetup).
  abstract lookState(): RemoteSetupState;
}
