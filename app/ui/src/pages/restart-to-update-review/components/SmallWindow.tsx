import type { ReactNode } from 'react';
import { AppIcon } from './AppIcon';

// The small window that stays on screen while Floqix is closed: Floqix's icon beside a title and a line
// under it, and what comes at its end or under them (children).
interface SmallWindowProps {
  title: string;
  text: string;
  children: ReactNode;
}

export function SmallWindow({ title, text, children }: SmallWindowProps) {
  return (
    <div role="status" className="flex w-full max-w-[350px] flex-wrap items-center gap-x-4 gap-y-3 rounded-[10px] border border-border bg-popover p-5 shadow-popover">
      <AppIcon size={40} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-body font-semibold text-foreground">{title}</p>
        <p className="text-control text-pretty text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}
