import { CheckCircleSolid, Circle, Spinner, XCircleSolid } from '@mynaui/icons-react';
import type { StepState } from '../lib/demoRun';
import { LoopAnimation } from '@/lib/loopAnimation';

// A step's state as a 16px icon: a grey ring while it waits, the sign-in's spinner while it
// runs, a green check once it's done, popping in as NumberedStep's does, and a red cross when it
// failed. Decorative, as the row says its state in words for a screen reader.
interface StepIconProps {
  state: StepState;
}

export function StepIcon({ state }: StepIconProps) {
  return (
    <span className="mt-[1.6px] grid size-4 shrink-0 place-items-center">
      {state === 'running' && <RunningIcon />}
      {state === 'waiting' && <Circle size={14} stroke={1.5} aria-hidden="true" className="text-muted-foreground" />}
      {state === 'done' && (
        <CheckCircleSolid
          size={18}
          aria-hidden="true"
          className="-m-px animate-in text-success duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0 zoom-in-60 motion-reduce:animate-none"
        />
      )}
      {state === 'failed' && <XCircleSolid size={18} aria-hidden="true" className="-m-px text-destructive" />}
    </span>
  );
}

function RunningIcon() {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  return <Spinner ref={spin} size={16} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="text-foreground" />;
}
