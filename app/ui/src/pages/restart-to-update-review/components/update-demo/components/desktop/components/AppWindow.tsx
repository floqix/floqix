import type { ReactNode } from 'react';
import { Minus, Square, X } from '@mynaui/icons-react';

// Floqix's window on a demo's desktop: its title bar, whose buttons do nothing here, and what the
// window shows under it (children), which goes by the window's own width, as it's a container.
interface AppWindowProps {
  children: ReactNode;
}

export function AppWindow({ children }: AppWindowProps) {
  return (
    <div className="@container flex h-full w-full max-w-[760px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar shadow-popover">
      <div aria-hidden="true" className="flex h-8 shrink-0 items-center justify-end gap-5 px-4 text-muted-foreground">
        <Minus size={12} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
        <Square size={10} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
        <X size={12} />
      </div>
      {children}
    </div>
  );
}
