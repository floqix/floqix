import type { Host, HostStatus, HostVersion, Project, Tab } from '../../../lib/bridge.ts';

// A row of the Hosts page's table: the local machine, which has no host, or one of the hosts
// the app has (host), with its name, its kind, what's under its name (where), whether Claude
// can work there now (status), which is offline whatever keeps it from that, the version of
// its host server (version, which the local machine has none of, and which is undefined until
// it has connected), the latest version while it has an update to it (update), and the
// projects and the sessions on it.
export interface HostListing {
  key: string;
  host?: Host;
  name: string;
  kind: 'local' | 'container' | 'ssh';
  where: string;
  status: HostStatus;
  version?: HostVersion;
  update?: string;
  projects: Project[];
  sessions: Tab[];
}
