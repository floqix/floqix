import type { NewProject } from './NewProject.ts';
import type { ProjectLabel } from './ProjectLabel.ts';

// A folder with a name, which tabs can be in (see Sessions): on the local machine, or on
// the host with the ID hostId, when it has one. open says whether the sidebar shows its
// tabs. maxConcurrentSessions is the most of its sessions that may run at the same time,
// while the rest wait their turn (see ConcurrencyLimit), or undefined for any number.
export interface Project extends NewProject, ProjectLabel {
  open: boolean;
}
