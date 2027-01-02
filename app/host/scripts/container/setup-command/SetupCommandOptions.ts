// What the app's command that the image's check runs says beside the app's key (see SetupCommand).
export interface SetupCommandOptions {
  // The port for the container's SSH server, or any that's free unless it's given.
  port?: string;
  // The pairing code that's piped to it, or none, as an app's from before pairing doesn't.
  code?: string;
  // The folder of the host's to mount, or '' for none. Left out, the command doesn't say.
  mount?: string;
}
