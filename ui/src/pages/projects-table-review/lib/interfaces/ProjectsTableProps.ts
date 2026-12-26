import type { DemoSessions } from '../demoSessions.ts';
import type { ProjectSort } from '../projectListings.ts';
import type { ProjectListing } from './ProjectListing.ts';

// What each option's table of projects takes: the demo it's in, the projects to list, in order
// (listings), whether it says which host each is on (showsHosts), and what it's sorted by, which
// a click on a column header changes (sort, onSort).
export interface ProjectsTableProps {
  demo: DemoSessions;
  listings: ProjectListing[];
  showsHosts: boolean;
  sort: ProjectSort;
  onSort: (sort: ProjectSort) => void;
}
