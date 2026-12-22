// The system's own notifications, such as Windows' toasts, about the tabs' agents (see
// window.notifications in preload.ts, and notifications.main.ts beside this file).
import type { Tab } from '@/lib/bridge';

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
  // something before it goes on, as Claude Code tells you when it needs your permission,
  // with what it asks (question), such as "Do you want to make this edit to CLAUDE.md?".
  // The system shows it only while the app's window isn't focused.
  static notifyPermission(tab: Pick<Tab, 'id' | 'title'>, question: string) {
    window.notifications.show(tab.id, `${tab.title} needs your permission`, question).catch((error) => {
      console.error("Couldn't show a notification:", error);
    });
  }

  // Calls listener(id) each time you click a notification about the tab numbered id, which
  // has brought the app's window forward. It returns a function that stops the calls.
  static onOpen(listener: (id: number) => void) {
    return window.notifications.onOpen(listener);
  }
}
