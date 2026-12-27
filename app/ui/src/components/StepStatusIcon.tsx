import { CheckCircle, Circle, DangerCircle, Hand, Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { SetupStepState } from '@/lib/setup-step-state/setupStepState';
import { SetupStepStates } from '@/lib/setup-step-state/setupStepStates';

// The icon beside something the app does by itself in setting a host up, or that's checked of a
// host on its page (CheckLine), for where it has got to: an empty grey circle before it starts;
// the spinner, turning (LoopAnimation.useSpin), while it runs; a green check once it's done,
// which pops in from 60% of its size over 200ms, as the sidebar's indicators do
// (StatusIndicator), or is there at once when the step found what it needed already there, or
// the check passed; the amber hand of a tab that needs you while it waits on you; and a red
// circle with ! when it failed. 16px, hidden from screen readers, as the words beside it say
// where it is. Under reduced motion the check comes at once and the spinner holds still.
interface StepStatusIconProps {
  state: SetupStepState;
}

export function StepStatusIcon({ state }: StepStatusIconProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  if (state === SetupStepStates.RUNNING) return <Spinner ref={spin} size={16} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0 text-foreground" />;
  if (state === SetupStepStates.DONE) {
    return (
      <CheckCircle
        size={16}
        stroke={1.5}
        aria-hidden="true"
        className="shrink-0 text-success animate-in fade-in-0 zoom-in-60 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
      />
    );
  }
  if (state === SetupStepStates.FOUND) return <CheckCircle size={16} stroke={1.5} aria-hidden="true" className="shrink-0 text-success" />;
  if (state === SetupStepStates.NEEDS_INPUT) return <Hand size={16} stroke={1.5} aria-hidden="true" className="shrink-0 text-needs-input" />;
  if (state === SetupStepStates.FAILED) return <DangerCircle size={16} stroke={1.5} aria-hidden="true" className="shrink-0 text-destructive" />;
  return <Circle size={16} stroke={1.5} aria-hidden="true" className="shrink-0 text-passive" />;
}
