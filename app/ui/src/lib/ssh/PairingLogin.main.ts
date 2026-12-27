import type { ConnectCommand } from '../hostServerConnection.main.ts';

// A login to a host for pairing with its host server (see FirstLogin), as an attempt at
// pairing goes through it (see PairingAttempt): ssh, started, joined to what the app's key is
// authorized to run there (command); the host key ssh was shown, or null when it wasn't shown
// one (hostKey); and everything ssh said of how it went, once it has ended (whatItSaid).
export interface PairingLogin {
  readonly command: ConnectCommand;
  hostKey(): string | null;
  whatItSaid(): Promise<string>;
}
