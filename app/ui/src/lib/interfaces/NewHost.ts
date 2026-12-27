import type { HostAddress } from './HostAddress.ts';
import type { NamedHost } from './NamedHost.ts';

// What Add a container and Add a host make a host from (see AddHostStep): how the app
// reaches it (see HostAddress), and its name, as in Host (see NamedHost).
export interface NewHost extends HostAddress, NamedHost {}
