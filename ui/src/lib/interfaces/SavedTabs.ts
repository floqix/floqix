import type { SavedTab, SavedTask } from '../bridge.ts';
import type { Project } from './Project.ts';
import type { Host } from './Host.ts';
import type { TaskDraft } from './TaskDraft.ts';

// The tabs, projects, hosts and tasks as Sessions saves them, with the number of the tab
// selected, the numbers the next new tab, project, host and task get, and the task you're
// writing, which isn't created yet. Sessions saved before there were hosts have neither
// hosts nor nextHostId, those saved before there were tasks neither tasks nor nextTaskId,
// and those saved while New task made a task at once no taskDraft.
export interface SavedTabs {
  tabs: SavedTab[];
  selectedId: number;
  nextId: number;
  projects: Project[];
  nextProjectId: number;
  hosts?: Host[];
  nextHostId?: number;
  tasks?: SavedTask[];
  nextTaskId?: number;
  taskDraft?: TaskDraft;
}
