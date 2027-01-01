// What a host is set up with for an app (see Host.setUp), as the app's command gives it.
export interface SetupOptions {
  // The app's public key (see AppKey).
  key: string;

  // The port of the host to have the SSH server on. A container takes 0 too, for any that's
  // free.
  port: number;

  // The app's one-time pairing code (see PairingCode), which the command of an app from before
  // pairing doesn't give.
  code?: string;
}
