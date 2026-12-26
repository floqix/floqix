import type { Project, Tab, Task } from '../../../../lib/bridge.ts';
import type { DemoHost } from './DemoHost.ts';

// A project as a demo's Projects page lists it: the project, the host it's on, if it's on
// one, its sessions, the tasks for it that aren't done (openTasks), and when you last sent a
// message in one of its sessions (lastActiveAt, a Date.now() time), if you ever did.
export interface ProjectListing {
  project: Project;
  host?: DemoHost;
  sessions: Tab[];
  openTasks: Task[];
  lastActiveAt?: number;
}
