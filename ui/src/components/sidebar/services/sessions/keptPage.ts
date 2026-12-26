// What the panel beside the sidebar shows, kept in the page's sessionStorage, for the
// page to show again once it has reloaded: a page open in the chat's place, the task
// whose page it is, and the Settings page's tab.
import type { SettingsTab } from '@/components/settings-page/SettingsPage';
import type { Task } from '@/lib/bridge';
import type { Page } from '../../Sidebar';

export class KeptPage {
  // What the panel shows (see Page), kept in the page's sessionStorage, which lasts until
  // the app closes, so a page open in the chat's place stays open when the page reloads.
  private static readonly PAGE_KEY = 'open-page';

  // The tab the Settings page shows, kept there too, so it opens again on the tab it
  // showed last.
  private static readonly SETTINGS_TAB_KEY = 'settings-tab';

  // The ID of the task whose page is open, kept there too while one is, so its page
  // stays open when the page reloads.
  private static readonly TASK_KEY = 'open-task';

  // What the panel shows as the page starts: what it showed before a reload, or the chat.
  // A task's page shows again only while there's still a task with the ID taskId among
  // tasks, and the Tasks page in its place otherwise.
  static page(tasks: Task[], taskId: number | null): Page {
    const kept = sessionStorage.getItem(KeptPage.PAGE_KEY);
    if (kept === 'task') return tasks.some((task) => task.id === taskId) ? 'task' : 'tasks';
    return kept === 'skills' || kept === 'performance' || kept === 'settings' || kept === 'tasks' || kept === 'new-task' || kept === 'hosts' || kept === 'projects' ? kept : 'chat';
  }

  // The ID of the task whose page was open before a reload, or null.
  static taskId() {
    const kept = Number(sessionStorage.getItem(KeptPage.TASK_KEY));
    return Number.isSafeInteger(kept) && kept > 0 ? kept : null;
  }

  // Keeps what the panel shows (page), with the ID of the task whose page it is (taskId),
  // for page and taskId to find after a reload.
  static keepPage(page: Page, taskId: number | null) {
    sessionStorage.setItem(KeptPage.PAGE_KEY, page);
    if (taskId === null) sessionStorage.removeItem(KeptPage.TASK_KEY);
    else sessionStorage.setItem(KeptPage.TASK_KEY, String(taskId));
  }

  // The tab the Settings page shows as the page starts: the one it showed before a
  // reload, or Updates.
  static settingsTab(): SettingsTab {
    const kept = sessionStorage.getItem(KeptPage.SETTINGS_TAB_KEY);
    return kept === 'usage' || kept === 'project-access' || kept === 'in-development' ? kept : 'updates';
  }

  // Keeps the tab the Settings page shows (tab), for settingsTab to find after a
  // reload.
  static keepSettingsTab(tab: SettingsTab) {
    sessionStorage.setItem(KeptPage.SETTINGS_TAB_KEY, tab);
  }
}
