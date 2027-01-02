import type { HostClient } from '../../host-clients/host-client/hostClient.main.ts';
import type { ProjectSwitches } from '../../projectSwitches.ts';

// One of your projects, as CustomizedProjects keeps it: its folder (path), an absolute path, the
// app's client of the container or the SSH host that it's on, or none on the local machine, and what's
// on in it of what you've added to Claude (switches).
export interface CustomizedProject {
  path: string;
  host?: HostClient;
  switches: ProjectSwitches;
}
