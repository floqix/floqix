import { WindowControls } from './components/window-controls/WindowControls';

// The window's title bar on Windows, which the app draws itself because the window has
// none of its own there (WindowTitlebar.main.ts): a 36px band across the top of the
// window in the sidebar's grey, so the top of the window runs on into the sidebar and
// the frame around the chat, with the window's buttons at its end (WindowControls).
// Anywhere else on it, dragging moves the window and a double-click maximizes or
// restores it, as on a native title bar. On other systems, which keep their own title
// bar, it draws nothing.
//
// Electron decides what drags from -webkit-app-region alone, so anything drawn over
// the bar later, such as a menu that opens up to the top of the window, drags the
// window there too unless it sets -webkit-app-region: no-drag.
export function WindowTitlebar() {
  if (window.appWindow.platform !== 'win32') return null;

  return (
    <header className="flex h-9 shrink-0 justify-end bg-sidebar select-none [-webkit-app-region:drag]">
      <WindowControls />
    </header>
  );
}
