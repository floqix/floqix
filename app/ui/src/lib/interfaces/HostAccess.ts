// How the app reaches a host (see Host): the line it reaches it by (reach), and for an SSH
// host, the user Claude runs as there and the port of the app's SSH server (linux). This is
// what Add a container or Add a host finds as it connects to a host.
export interface HostAccess {
  reach?: string;
  linux?: { user: string; port: number };
}
