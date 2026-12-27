import { HostTarget } from './hostTarget.ts';

// A host the app reaches over SSH: as user, at the first of its addresses that answers, each on
// its port, trusting only its host key (hostKey, its type and then its key, as "ssh-ed25519
// AAAA…") (see HostTarget).
export class SshTarget extends HostTarget {
  readonly user: string;
  readonly addresses: { host: string; port: number }[];
  readonly hostKey: string;

  constructor(user: string, addresses: { host: string; port: number }[], hostKey: string) {
    super();
    this.user = user;
    this.addresses = addresses;
    this.hostKey = hostKey;
  }
}
