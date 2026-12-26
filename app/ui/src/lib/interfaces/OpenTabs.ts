import type { Tab } from './Tab.ts';
import type { Project } from './Project.ts';
import type { ProjectAccess } from './ProjectAccess.ts';
import type { Host } from './Host.ts';
import type { Task } from './Task.ts';
import type { TaskDraft } from './TaskDraft.ts';

// The tabs, projects, hosts and tasks as Sessions keeps them, with the ID of the tab
// selected (selectedId), the IDs the next new tab, project, host and task get (nextId,
// nextProjectId, nextHostId, nextTaskId), the task you're writing, which isn't created yet
// (taskDraft), and which projects' sessions you've let read those in another (projectAccess).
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
  taskDraft: TaskDraft;
  projectAccess: ProjectAccess[];
}
