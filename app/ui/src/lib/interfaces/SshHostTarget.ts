// A host the app reaches over SSH, as a HostTarget (see HostLine): as user, at the first of
// its addresses that answers, each on its port, trusting only its host key (hostKey, its type
// and then its key, as "ssh-ed25519 AAAA…").
export interface SshHostTarget {
  kind: 'ssh';
  user: string;
  addresses: { host: string; port: number }[];
  hostKey: string;
}
