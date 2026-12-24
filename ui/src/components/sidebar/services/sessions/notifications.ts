// The system's own notifications, such as Windows' toasts, about the tabs' agents (see
// window.notifications in preload.ts, and notifications.main.ts beside this file).
import type { PermissionRequest, Tab } from '@/lib/bridge';

export class Notifications {
  // Tells you that the agent of a tab (tab: { id, title }) is done and waits for you: it
  // answered, or it ran into a problem (failed). The system shows it only while the
  // app's window isn't focused.
  static notifyDone(tab: Pick<Tab, 'id' | 'title'>, failed: boolean) {
    const body = failed ? 'The agent ran into a problem.' : 'Your agent is waiting on you to continue.';
    window.notifications.show(tab.id, `${tab.title} needs your input`, body).catch((error) => {
      console.error("Couldn't show a notification:", error);
    });
  }

  // Tells you that the agent of a tab (tab: { id, title }) waits on you to allow or deny
  // something before it goes on (request), as Claude Code tells you when it needs your
  // permission, with what it asks, such as "Do you want to make this edit to CLAUDE.md?";
  // or to answer the questions it asks you, with the first of them, such as "Session 3
  // has a question for you" over "Which layout do you want?". The system shows it only
  // while the app's window isn't focused.
  static notifyPermission(tab: Pick<Tab, 'id' | 'title'>, request: PermissionRequest) {
    const title = request.questions ? `${tab.title} has a question for you` : `${tab.title} needs your permission`;
    window.notifications.show(tab.id, title, request.question).catch((error) => {
      console.error("Couldn't show a notification:", error);
    });
  }

  // Calls listener(id) each time you click a notification about the tab with the ID id,
  // which has brought the app's window forward. It returns a function that stops the
  // calls.
  static onOpen(listener: (id: number) => void) {
    return window.notifications.onOpen(listener);
  }
}
