import type { Tab } from './Tab.ts';
import type { Project } from './Project.ts';
import type { ProjectAccess } from './ProjectAccess.ts';
import type { Host } from './Host.ts';
import type { Task } from './Task.ts';
import type { TaskDraft } from './TaskDraft.ts';

// The tabs, projects, hosts and tasks as Sessions keeps them, with the ID of the tab
// selected (selectedId), the task you're writing, which isn't created yet (taskDraft), and
// which projects' sessions you've let read those in another (projectAccess). OpenTabs adds
// the IDs the next new ones get.
export interface OpenItems {
  tabs: Tab[];
  selectedId: number;
  projects: Project[];
  hosts: Host[];
  tasks: Task[];
  taskDraft: TaskDraft;
  projectAccess: ProjectAccess[];
}
