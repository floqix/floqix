// Where an app reaches the host server's own SSH server on a host that has been set up: the port
// of the host it's on, and the public host key it shows, as "ssh-ed25519 AAAA…".
export interface SshEndpoint {
  port: number;
  hostKey: string;
}
