import type { Host, Project, Tab } from '../../../lib/bridge.ts';

// A row of the Hosts page's table: the local machine, which has no host, or one of the hosts
// the app has (host), with its name, its kind, what's under its name (where), whether Claude
// can work there now (status), and the projects and the sessions on it.
export interface HostListing {
  key: string;
  host?: Host;
  name: string;
  kind: 'local' | 'container' | 'ssh';
  where: string;
  status: 'connected' | 'connecting' | 'offline' | 'not-set-up' | 'not-installed' | 'installing' | 'signed-out' | 'signing-in';
  projects: Project[];
  sessions: Tab[];
}
