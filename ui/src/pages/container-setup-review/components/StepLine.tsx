import { MeterBar } from '@/components/common/MeterBar';
import { StepStatusIcon } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/setup-chapters/components/StepStatusIcon';
import type { SetupStepState } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps';

// One step of a setup the app does by itself, as a step of Add a host's chapters shows
// (SetupStepRow): its mark, its line in 13px (title), grey before it starts and
// medium-weight while it runs, with what came of it after it in 12px grey (detail); and
// under it, while something downloads, how much of it has come, as a thin bar (progress,
// from 0 to 1).
interface StepLineProps {
  state: SetupStepState;
  title: string;
  detail: string;
  progress?: number;
}

export function StepLine({ state, title, detail, progress }: StepLineProps) {
  let look = 'text-foreground';
  if (state === 'pending') look = 'text-muted-foreground';
  else if (state === 'running') look = 'font-medium text-foreground';

  return (
    <li className="flex flex-col gap-1.5 py-[3px]">
      <div className="grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2.5">
        <span className="mt-0.5 grid size-4 place-items-center">
          <StepStatusIcon state={state} />
        </span>
        <span className="min-w-0 text-control">
          <span className={look}>{title}</span>
          {detail && <span className="ml-1.5 text-small text-muted-foreground tabular-nums">{detail}</span>}
        </span>
      </div>
      {progress !== undefined && (
        <div className="pb-1 pl-[26px]">
          <MeterBar thin parts={[{ value: progress, tone: 'passive' }]} total={1} />
        </div>
      )}
    </li>
  );
}
