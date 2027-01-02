// Runs in the main process (see the top of main.ts): what the title bar beside it
// (WindowTitlebar.tsx) needs from the window. The page asks through window.appWindow
// (see preload.ts).
import { app, BrowserWindow, type BrowserWindowConstructorOptions, type IpcMainInvokeEvent } from 'electron';
import { AppFlags } from '../../lib/app-flags/appFlags.main.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';

// The window options the title bar needs, which main.ts gives the window. On Windows the
// page draws the title bar itself, in the sidebar's grey, so the window's top blends into
// the app. This takes away Windows' own title bar and its buttons, and the menu bar with
// them; the menu's shortcuts, such as Ctrl+R and Ctrl+Shift+I, still work. The window
// still resizes from its edges and snaps. Other systems keep their title bar.
export const windowOptions: BrowserWindowConstructorOptions = process.platform === 'win32' ? { titleBarStyle: 'hidden' } : {};

// The buttons of the title bar the page draws on Windows (WindowControls): minimize,
// maximize or restore, and close the window they're in, and say whether it's maximized.
// An app started with --hidden (see main.ts) never minimizes or maximizes its window,
// because Windows would show the window to carry either out.
const HIDDEN = AppFlags.HIDDEN.isGiven();
function windowOf(event: IpcMainInvokeEvent) {
  return BrowserWindow.fromWebContents(event.sender);
}
Bridge.handle('window:minimize', (event) => {
  if (!HIDDEN) windowOf(event)?.minimize();
});
Bridge.handle('window:toggle-maximize', (event) => {
  if (HIDDEN) return;
  const win = windowOf(event);
  if (win?.isMaximized()) win.unmaximize();
  else win?.maximize();
});
Bridge.handle('window:close', (event) => windowOf(event)?.close());
Bridge.handle('window:is-maximized', (event) => windowOf(event)?.isMaximized() ?? false);

// Tells the page each time the window is maximized or restored, however that
// happened, so its maximize button shows which of the two it would do.
app.on('browser-window-created', (_event, win) => {
  const sendMaximized = () => Bridge.send(win.webContents, 'window:maximized', win.isMaximized());
  win.on('maximize', sendMaximized);
  win.on('unmaximize', sendMaximized);
});
