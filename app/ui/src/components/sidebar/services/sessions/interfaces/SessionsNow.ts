import type { Host } from '../../../../../lib/interfaces/Host.ts';
import type { OpenProjectPage } from '../../../../../lib/interfaces/OpenProjectPage.ts';
import type { PanelPage } from '../../../../../lib/panel-pages/panelPage.ts';
import type { Project } from '../../../../../lib/interfaces/Project.ts';
import type { ProjectAccess } from '../../../../../lib/interfaces/ProjectAccess.ts';
import type { Tab } from '../../../../../lib/interfaces/Tab.ts';
import type { Task } from '../../../../../lib/interfaces/Task.ts';
import type { TaskDraft } from '../../../../../lib/interfaces/TaskDraft.ts';
import type { SettingsTab } from '../../../../../lib/settings-tabs/settingsTab.ts';

// The sessions as they are at one moment (see Sessions): the tabs, the projects, the hosts,
// the tasks and the one you're writing (taskDraft), which projects' sessions you've let read
// those in another (projectAccess), the ID of the tab selected (selectedId), what the panel
// shows (page), under the projects' pages that are open (projectPages), each over the one before
// it, the tab the Settings page shows (settingsTab), the task whose page the panel
// shows while page is a task's (openTaskId), and the host whose page it shows while page is
// the Hosts page (openHostId), left out for the table of them all. Each change makes a new
// one, with a new list for each list that changed, so React tells one from the next.
export interface SessionsNow {
  tabs: Tab[];
  selectedId: number;
  projects: Project[];
  hosts: Host[];
  tasks: Task[];
  taskDraft: TaskDraft;
  projectAccess: ProjectAccess[];
  page: PanelPage;
  projectPages: OpenProjectPage[];
  settingsTab: SettingsTab;
  openTaskId?: number;
  openHostId?: number;
}
