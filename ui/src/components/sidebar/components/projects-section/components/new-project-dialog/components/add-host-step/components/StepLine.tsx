import type { ReactNode } from 'react';
import { StepStatusIcon } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/StepStatusIcon';
import { SetupStepStyles, type SetupStepState } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/setupStepStyles';

// Something the app does by itself in setting a container up, as a step of Add a host's
// setup looks (SetupStepRow): its icon (StepStatusIcon), its line in 13px (title), in the
// look of where it has got to (SetupStepStyles), with what came of it after it in 12px grey
// (detail). Under it goes what it shows or asks of you while it's there (children), such
// as a download's progress bar, or Try again.
interface StepLineProps {
  state: SetupStepState;
  title: string;
  detail?: string;
  children?: ReactNode;
}

export function StepLine({ state, title, detail, children }: StepLineProps) {
  return (
    <div className="grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2.5 py-[3px]">
      <span className="mt-0.5 grid size-4 place-items-center">
        <StepStatusIcon state={state} />
      </span>
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-control [overflow-wrap:anywhere]">
          <span className={SetupStepStyles.TITLE[state]}>{title}</span>
          {detail && (
            <>
              {/* Only a screen reader gets the comma, without which it runs the two together. */}
              <span className="sr-only">, </span>
              <span className="ml-1.5 text-small text-muted-foreground tabular-nums">{detail}</span>
            </>
          )}
        </p>
        {children}
      </div>
    </div>
  );
}
