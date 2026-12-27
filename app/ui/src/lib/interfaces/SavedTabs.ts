import type { SavedTab } from './SavedTab.ts';
import type { SavedTask } from './SavedTask.ts';
import type { Project } from './Project.ts';
import type { ProjectAccess } from './ProjectAccess.ts';
import type { Host } from './Host.ts';
import type { TaskDraft } from './TaskDraft.ts';

// The tabs, projects, hosts and tasks as Sessions saves them, with the ID of the tab
// selected, the IDs the next new tab, project, host and task get, and the task you're
// writing, which isn't created yet. Sessions saved before there were hosts have neither
// hosts nor nextHostId, those saved before there were tasks neither tasks nor nextTaskId,
// and those saved while New task created a task at once no taskDraft. projectAccess is which
// projects' sessions may read those in another, once you've allowed any to.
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
  projectAccess?: ProjectAccess[];
}
