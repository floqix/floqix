import type { HostListing } from '../../../../components/hosts-page/lib/HostListing.ts';
import type { Room } from './Room.ts';

// A host as the demos have it: its row on the Hosts page, and what its health checks find there
// while all is well. The local machine has no memory, as only Linux says how much is left.
export interface DemoHost extends HostListing {
  disk: Room;
  memory?: Room;
}
