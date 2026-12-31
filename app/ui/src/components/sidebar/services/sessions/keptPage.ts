// What the panel beside the sidebar shows, kept in the page's sessionStorage, for the
// page to show again once it has reloaded: a page open in the chat's place, the task or
// the host whose page it is, the Settings page's tab, and the projects' pages over it.
import type { SettingsTab } from '@/lib/settings-tabs/settingsTab';
import { SettingsPageTabs } from '@/lib/settings-tabs/settingsPageTabs';
import type { Project, Task } from '@/lib/bridge';
import type { OpenProjectPage } from '@/lib/interfaces/OpenProjectPage';
import { JsonStorage } from '@/lib/jsonStorage';
import type { PanelPage } from '@/lib/panel-pages/panelPage';
import { PanelPages } from '@/lib/panel-pages/panelPages';
import { ProjectPageTabs } from '@/lib/project-tabs/projectPageTabs';
import type { KeptProjectPage } from './interfaces/KeptProjectPage';

export class KeptPage {
  // What the panel shows (see PanelPage), kept in the page's sessionStorage, which lasts until
  // the app closes, so a page open in the chat's place stays open when the page reloads.
  private static readonly PAGE_KEY = 'open-page';

  // The tab the Settings page shows, kept there too, so it opens again on the tab it
  // showed last.
  private static readonly SETTINGS_TAB_KEY = 'settings-tab';

  // The ID of the task whose page is open, kept there too while one is, so its page
  // stays open when the page reloads.
  private static readonly TASK_KEY = 'open-task';

  // The ID of the host whose page is open, kept there too in the same way.
  private static readonly HOST_KEY = 'open-host';

  // The projects' pages that are open, kept there too while any is, each over the one before it.
  private static readonly PROJECTS_KEY = 'open-projects';

  // What the panel shows as the page starts: what it showed before a reload, or the chat.
  // A task's page shows again only while there's still a task with the ID taskId among
  // tasks, and the Tasks page in its place otherwise.
  static page(tasks: Task[], taskId?: number) {
    const kept = PanelPages.named(sessionStorage.getItem(KeptPage.PAGE_KEY) ?? '');
    if (kept === PanelPages.TASK && !tasks.some((task) => task.id === taskId)) return PanelPages.TASKS;
    return kept;
  }

  // The ID of the task whose page was open before a reload, or undefined.
  static taskId() {
    const kept = Number(sessionStorage.getItem(KeptPage.TASK_KEY));
    return Number.isSafeInteger(kept) && kept > 0 ? kept : undefined;
  }

  // The ID of the host whose page was open before a reload, the local machine's own among
  // them (see LocalMachine), or undefined.
  static hostId() {
    const kept = sessionStorage.getItem(KeptPage.HOST_KEY);
    return kept !== null && /^\d+$/.test(kept) ? Number(kept) : undefined;
  }

  // The projects' pages that were open before a reload, but for those of projects that aren't
  // among projects any more.
  static projectPages(projects: Project[]): OpenProjectPage[] {
    const kept = JsonStorage.read(sessionStorage, KeptPage.PROJECTS_KEY);
    if (!Array.isArray(kept)) return [];
    return kept
      .filter((page: KeptProjectPage) => projects.some((project) => project.id === page?.projectId))
      .map(({ projectId, tab }: KeptProjectPage) => ({ projectId, tab: ProjectPageTabs.named(tab) }));
  }

  // Keeps the projects' pages that are open (pages), for projectPages to find after a reload.
  static keepProjectPages(pages: OpenProjectPage[]) {
    if (pages.length === 0) sessionStorage.removeItem(KeptPage.PROJECTS_KEY);
    else JsonStorage.write(sessionStorage, KeptPage.PROJECTS_KEY, pages.map(({ projectId, tab }): KeptProjectPage => ({ projectId, tab: tab.name })));
  }

  // Keeps what the panel shows (page), with the ID of the task (taskId) or the host (hostId)
  // whose page it is, for page, taskId and hostId to find after a reload.
  static keepPage(page: PanelPage, taskId?: number, hostId?: number) {
    sessionStorage.setItem(KeptPage.PAGE_KEY, page.name);
    KeptPage.keepId(KeptPage.TASK_KEY, taskId);
    KeptPage.keepId(KeptPage.HOST_KEY, hostId);
  }

  // The tab the Settings page shows as the page starts: the one it showed before a
  // reload, or Updates.
  static settingsTab() {
    return SettingsPageTabs.named(sessionStorage.getItem(KeptPage.SETTINGS_TAB_KEY) ?? '');
  }

  // Keeps the tab the Settings page shows (tab), for settingsTab to find after a
  // reload.
  static keepSettingsTab(tab: SettingsTab) {
    sessionStorage.setItem(KeptPage.SETTINGS_TAB_KEY, tab.name);
  }

  // Keeps id under key, or nothing there for undefined.
  private static keepId(key: string, id?: number) {
    if (id === undefined) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, String(id));
  }
}
