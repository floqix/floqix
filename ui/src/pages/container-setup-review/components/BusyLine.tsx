import type { ReactNode } from 'react';
import { StepStatusIcon } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/setup-chapters/components/StepStatusIcon';

// What the app is waiting on or doing, beside its spinner, in 12px grey (children). A
// screen reader hears it as it changes, without the keyboard moving.
interface BusyLineProps {
  children: ReactNode;
}

export function BusyLine({ children }: BusyLineProps) {
  return (
    <div role="status" className="grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2 text-small-relaxed text-muted-foreground">
      <span className="mt-[1.6px] grid size-4 place-items-center">
        <StepStatusIcon state="running" />
      </span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
