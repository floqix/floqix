import type { SavedTab } from '../bridge.ts';
import type { Project } from './Project.ts';
import type { Host } from './Host.ts';

// The tabs, projects and hosts as Sessions saves them, with the number of the tab
// selected and the numbers the next new tab, project and host get. Sessions saved before
// there were hosts have neither hosts nor nextHostId.
export interface SavedTabs {
  tabs: SavedTab[];
  selectedId: number;
  nextId: number;
  projects: Project[];
  nextProjectId: number;
  hosts?: Host[];
  nextHostId?: number;
}
