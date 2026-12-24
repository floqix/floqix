import type { ReactNode } from 'react';
import { PopupLayer } from './components/PopupLayer';

// A demo's window, a small copy of the app's, 620px tall: the window's grey, with the
// sidebar (sidebar) at its left, 240px wide, and the centre panel beside it, holding the
// chat that's open (children), or nothing. While a popup is open over it (popup), the rest
// takes no clicks and no keyboard, as in the app.
interface AppWindowProps {
  sidebar: ReactNode;
  popup?: ReactNode;
  children?: ReactNode;
}

export function AppWindow({ sidebar, popup, children }: AppWindowProps) {
  const covered = Boolean(popup);

  return (
    <div className="relative flex h-[620px] overflow-hidden rounded-[12px] border border-border bg-sidebar">
      <div inert={covered} className="w-60 shrink-0 overflow-hidden pt-1">
        {sidebar}
      </div>
      <div inert={covered} className="my-2 mr-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
        {children}
      </div>
      {popup && <PopupLayer>{popup}</PopupLayer>}
    </div>
  );
}
