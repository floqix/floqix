import type { Host, HostVersion, Project, Tab } from '../../../../lib/bridge.ts';
import type { Availability } from '../../../../lib/host-availability/availabilityStatus.ts';
import type { ListingKind } from '../listing-kind/listingKind.ts';

// A row of the Hosts page's table: the local machine, which has no host, or one of the hosts
// the app has (host), with its ID, which is the local machine's own for that (see
// LocalMachine), its name, its kind, what's under its name (where), how it is now (status), the
// version of its host server (version, which the local machine has none of, and which is
// undefined until it has connected), the latest version while it has an update to it (update),
// and the projects and the sessions on it.
export interface HostListing {
  id: number;
  host?: Host;
  name: string;
  kind: ListingKind;
  where: string;
  status: Availability;
  version?: HostVersion;
  update?: string;
  projects: Project[];
  sessions: Tab[];
}
