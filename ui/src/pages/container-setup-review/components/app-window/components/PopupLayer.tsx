import type { ReactNode } from 'react';

// A popup over a demo's window, as the app's own (Dialog) sits over the app: the window
// dimmed under it, 45% near-black and blurred by 1px, and the white panel in its middle,
// 560px wide, 16px clear of its edges at least, with a faint edge, a soft shadow and 10px
// corners. As it opens, the window dims over 80ms while the panel fades in and grows from
// 95% over 120ms. It holds a DemoPopup (children).
interface PopupLayerProps {
  children: ReactNode;
}

export function PopupLayer({ children }: PopupLayerProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-4">
      <div aria-hidden="true" className="absolute inset-0 animate-in bg-scrim backdrop-blur-[1px] duration-80 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0" />
      <div className="relative flex max-h-full w-[560px] max-w-full animate-in flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover duration-120 ease-[cubic-bezier(0.23,1,0.32,1)] zoom-in-95 fade-in-0 motion-reduce:animate-none">
        {children}
      </div>
    </div>
  );
}
