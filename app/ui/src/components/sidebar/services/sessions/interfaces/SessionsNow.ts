import type { OpenItems } from '../../../../../lib/interfaces/OpenItems.ts';
import type { SettingsTab } from '../../../../settings-page/SettingsPage.tsx';
import type { Page } from '../../../Sidebar.tsx';

// The sessions as they are at one moment: the tabs, the projects, the hosts, the tasks and
// the one you're writing (taskDraft), which projects' sessions you've let read those in
// another (projectAccess), and the ID of the tab selected (selectedId) (see OpenItems); what
// the panel shows (page), the tab the Settings page shows (settingsTab), the task whose page
// the panel shows while page is 'task' (openTaskId), and the host whose page it shows while
// page is 'hosts' (openHostId), or null for the table of them all. Each change makes a new
// one, with a new list for each list that changed, so React tells one from the next.
export interface SessionsNow extends OpenItems {
  page: Page;
  settingsTab: SettingsTab;
  openTaskId: number | null;
  openHostId: number | null;
}
