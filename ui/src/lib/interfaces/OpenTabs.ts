import type { Tab } from './Tab.ts';
import type { Project } from './Project.ts';
import type { Host } from './Host.ts';
import type { Task } from './Task.ts';

// The tabs, projects, hosts and tasks as Sessions keeps them, with the number of the tab
// selected (selectedId) and the numbers the next new tab, project, host and task get
// (nextId, nextProjectId, nextHostId, nextTaskId).
export interface OpenTabs {
  tabs: Tab[];
  selectedId: number;
  nextId: number;
  projects: Project[];
  nextProjectId: number;
  hosts: Host[];
  nextHostId: number;
  tasks: Task[];
  nextTaskId: number;
}
