import type { NamedProject } from './NamedProject.ts';

// A folder with a name, which tabs can be in (see Sessions): on the local machine, or on
// the host with the ID hostId, when it has one. open says whether the sidebar shows its
// tabs. maxConcurrentSessions is the most of its sessions that may run at the same time,
// while the rest wait their turn (see ConcurrencyManager), or undefined for any number.
// customizationsOff has the IDs of those of your skills, MCP servers and plugins that are off
// in it (see ProjectSwitches), or is undefined while none has been.
export interface Project extends NamedProject {
  path: string;
  open: boolean;
  hostId?: number;
  maxConcurrentSessions?: number;
  customizationsOff?: string[];
}
