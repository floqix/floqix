// What a host's host server said of itself as the app last connected to it (see
// HostServerConnection.version): its version, such as 1.6.7, the same for a container and an
// SSH host, empty for one built by hand, which has none, and left out for one from before hosts
// said; whether it can update itself (updatesItself, see HostsBridge.update); whether it keeps copies
// of your skills and plugins, for claude there to start with (keepsCopies, see HostClient.writeCopy);
// and whether the claudes it starts load the copies in their project's .floqix folder (loadsCopies).
// Each of the last two is left out for one from before that.
export interface HostServerVersion {
  version?: string;
  updatesItself: boolean;
  keepsCopies?: boolean;
  loadsCopies?: boolean;
}
