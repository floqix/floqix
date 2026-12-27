import type { HostAccess } from './HostAccess.ts';

// A host the app has connected to, by its address, a hostname or an IP address, with how
// it reaches it (see HostAccess). Reconnecting a host the app has already changes these
// alone (see Host).
export interface ReachedHost extends HostAccess {
  address: string;
}
