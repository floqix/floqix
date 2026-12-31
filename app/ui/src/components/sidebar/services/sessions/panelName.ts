// What the chat or the page that the panel shows is called, for a project's page that opened over it
// to say where its way back goes (see ProjectPage). Its test runs it in Node, which finds our files
// by their paths, with .ts.
import { LocalMachine } from '../../../../lib/localMachine.ts';
import { PanelPages } from '../../../../lib/panel-pages/panelPages.ts';
import type { SessionsNow } from './interfaces/SessionsNow.ts';

export class PanelName {
  // As now has it: the name of the session, the task or the host that it's about, or else the
  // page's own title.
  static of({ page, tabs, selectedId, tasks, openTaskId, hosts, openHostId }: SessionsNow) {
    if (page === PanelPages.CHAT) return tabs.find((tab) => tab.id === selectedId)?.title || page.title;
    if (page === PanelPages.TASK) return tasks.find((task) => task.id === openTaskId)?.name || page.title;
    if (page !== PanelPages.HOSTS) return page.title;
    return openHostId === LocalMachine.ID ? LocalMachine.NAME : (hosts.find((host) => host.id === openHostId)?.name ?? page.title);
  }
}
