import type { DemoHost } from './DemoHost.ts';
import type { ProjectListing } from './ProjectListing.ts';

// The projects of one host, as option B4 lists them together: the host, or none for the local
// machine, and its projects, in the table's order.
export interface HostGroup {
  host?: DemoHost;
  listings: ProjectListing[];
}
