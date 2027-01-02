// Runs in the main process (see the top of main.ts): a mock of the system's notifications, in an
// app started with --hidden, which shows none and doesn't draw your eye: it only logs the
// notification it would have shown. Showing none also leaves Windows' shortcut alone (see
// RealSystemNotifications), which Electron points at the electron.exe of whichever copy of the
// app showed a notification last, such as one in a worktree about to be deleted.
import type { BrowserWindow } from 'electron';
import { SystemNotifications } from './systemNotifications.main.ts';

export class MockSystemNotifications extends SystemNotifications {
  show(_win: BrowserWindow, _tabId: number, title: string, body: string) {
    console.log(`Hidden, so not showing the notification "${title}: ${body}"`);
  }
}
