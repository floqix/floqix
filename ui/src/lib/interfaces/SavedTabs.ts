import type { SavedTab } from '../bridge.ts';
import type { Project } from './Project.ts';
import type { Host } from './Host.ts';
import type { Task } from './Task.ts';

// The tabs, projects, hosts and tasks as Sessions saves them, with the number of the tab
// selected and the numbers the next new tab, project, host and task get. Sessions saved
// before there were hosts have neither hosts nor nextHostId, and those saved before
// there were tasks neither tasks nor nextTaskId.
export interface SavedTabs {
  tabs: SavedTab[];
  selectedId: number;
  nextId: number;
  projects: Project[];
  nextProjectId: number;
  hosts?: Host[];
  nextHostId?: number;
  tasks?: Task[];
  nextTaskId?: number;
}
