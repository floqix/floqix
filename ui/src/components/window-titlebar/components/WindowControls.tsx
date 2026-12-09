import { useEffect, useState } from 'react';
import { Minus, Square, X } from '@mynaui/icons-react';
import { Copy } from 'lucide-react';

// What the three buttons share, then how minimize and maximize answer the pointer, and
// how close does. Tailwind only finds class names written out in full, so keep them whole.
const BUTTON =
  'grid h-full w-[46px] cursor-pointer place-items-center text-muted-foreground outline-none transition-[background-color,color] duration-120 ease-[ease]';
const GREY_FILL = 'hover:bg-titlebar-hover hover:text-foreground active:bg-titlebar-active';
const RED_FILL = 'hover:bg-titlebar-close hover:text-on-dark active:bg-titlebar-close-active active:text-on-dark';

// The window's buttons at the end of the title bar on Windows: minimize, maximize and
// close, each asking the main process to do it (see WindowTitlebar.main.ts). While the
// window is maximized, the middle one restores it instead, and shows that it will.
//
// Their look: each is 46px wide and as tall as the title bar, its icon in the grey of an
// unselected tab's title (muted-foreground): Myna's minus and cross at 14px, and for
// maximize Myna's square at 12px, or once maximized lucide's two overlapping squares
// (its copy icon), which stand for restore. Hovering fills a button with near-black at
// 8% (titlebar-hover) and turns its icon near-black, both over 120ms; pressing deepens
// the fill to 12% (titlebar-active). Close turns Windows' red instead (titlebar-close)
// with a white icon, and a darker red while pressed (titlebar-close-active). The pointer
// is a hand over them, and there's no focus ring. The colours are in
// src/styles/colors.css.
export function WindowControls() {
  const [maximized, setMaximized] = useState(false);

  // Asked once, then kept up to date by WindowTitlebar.main.ts, which says so however
  // the window was maximized or restored, such as by a double-click on the title bar or
  // Win+Up.
  useEffect(() => {
    let mounted = true;
    window.appWindow.isMaximized().then((value) => mounted && setMaximized(value));
    const stop = window.appWindow.onMaximizedChange(setMaximized);
    return () => {
      mounted = false;
      stop();
    };
  }, []);

  function handleMinimize() {
    window.appWindow.minimize();
  }

  function handleMaximize() {
    window.appWindow.toggleMaximize();
  }

  function handleClose() {
    window.appWindow.close();
  }

  return (
    // The buttons take clicks rather than dragging the window, as the bar around them does.
    <div role="group" aria-label="Window" className="flex h-full shrink-0 [-webkit-app-region:no-drag]">
      <button type="button" aria-label="Minimize" onClick={handleMinimize} className={`${BUTTON} ${GREY_FILL}`}>
        <Minus size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={maximized ? 'Restore' : 'Maximize'}
        onClick={handleMaximize}
        className={`${BUTTON} ${GREY_FILL}`}
      >
        {maximized ? (
          <Copy size={12} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Square size={12} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        )}
      </button>
      <button type="button" aria-label="Close" onClick={handleClose} className={`${BUTTON} ${RED_FILL}`}>
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
