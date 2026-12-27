import type { HostAddress } from './HostAddress.ts';

// What Add a container and Add a host make a host from (see AddHostStep): how the app
// reaches it, and its name, as in Host.
export interface NewHost extends HostAddress {
  name: string;
}
