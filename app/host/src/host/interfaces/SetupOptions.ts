// What a host is set up with for an app (see Host.setUp), as the app's command gives it.
export interface SetupOptions {
  // The app's public key (see AppKey).
  key: string;

  // The port of the host to have the SSH server on. A container takes 0 too, for any that's
  // free.
  port: number;

  // The folder of the host's for its container to have mounted (see MountedFolder), or '' for
  // none. Left out, a container that's there keeps the one it has. An SSH host takes none, as
  // Claude works in the host's own folders there.
  mount?: string;

  // The app's one-time pairing code (see PairingCode), which the command of an app from before
  // pairing doesn't give.
  code?: string;
}
