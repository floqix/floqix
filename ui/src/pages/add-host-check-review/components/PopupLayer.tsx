import type { ReactNode } from 'react';

// A popup over a demo's window, as the app's popup (Dialog) sits over the app: the window
// dimmed under it, 45% near-black and blurred by 1px, fading in over 80ms, and the popup
// (children) in its middle, 16px clear of its edges at least. While closing, the dimming
// fades out over 60ms, as Dialog's does, and stays out until the layer goes. While
// covered, another popup is open over this one, so nothing in it takes the keyboard or
// clicks, as Dialog keeps focus in the popup on top.
interface PopupLayerProps {
  closing?: boolean;
  covered?: boolean;
  children: ReactNode;
}

export function PopupLayer({ closing = false, covered = false, children }: PopupLayerProps) {
  return (
    <div inert={covered} className="absolute inset-0 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-scrim backdrop-blur-[1px] ${
          closing
            ? 'animate-out fade-out-0 duration-60 ease-[ease-in] fill-mode-forwards'
            : 'animate-in fade-in-0 duration-80 ease-[cubic-bezier(0.23,1,0.32,1)]'
        }`}
      />
      {children}
    </div>
  );
}
