import type { Tab } from './Tab.ts';
import type { Project } from './Project.ts';
import type { Host } from './Host.ts';

// The tabs, projects and hosts as Sessions keeps them, with the number of the tab
// selected (selectedId) and the numbers the next new tab, project and host get (nextId,
// nextProjectId, nextHostId).
export interface OpenTabs {
  tabs: Tab[];
  selectedId: number;
  nextId: number;
  projects: Project[];
  nextProjectId: number;
  hosts: Host[];
  nextHostId: number;
}
