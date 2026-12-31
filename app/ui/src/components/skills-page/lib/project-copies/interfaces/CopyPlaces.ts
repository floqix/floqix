import type { Host, Project } from '../../../../../lib/bridge.ts';

// Where the copies of what you've added are, as the page has it now: your projects, the hosts that
// they can be on, and whether the app can reach each host, by its ID (statusOf; see HostStatuses).
export interface CopyPlaces {
  projects: Project[];
  hosts: Host[];
  statusOf: (hostId: number) => string;
}
