import { useEffect, useState } from 'react';

// The app's window, as the page sees it through window.appWindow (see
// WindowTitlebar.main.ts).
export class AppWindow {
  // Whether the window is maximized, for the component that calls it, which draws again
  // each time that changes: asked once, then kept up to date by WindowTitlebar.main.ts,
  // which says so however the window was maximized or restored, such as by a
  // double-click on the title bar or Win+Up.
  static useMaximized() {
    const [maximized, setMaximized] = useState(false);

    useEffect(() => {
      let mounted = true;
      window.appWindow.isMaximized().then((value) => mounted && setMaximized(value));
      const stop = window.appWindow.onMaximizedChange(setMaximized);
      return () => {
        mounted = false;
        stop();
      };
    }, []);

    return maximized;
  }
}
