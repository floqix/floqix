import type { ReactNode } from 'react';

// What the side panel holds under its header (children), which scrolls on its own, with a
// thin scrollbar, as the app's side panels do.
interface PanelBodyProps {
  children: ReactNode;
}

export function PanelBody({ children }: PanelBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      {children}
    </div>
  );
}
