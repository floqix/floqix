import { CheckCircle, Circle, DangerCircle, DangerTriangle, Hand, Spinner } from '@mynaui/icons-react';
import type { SetupStepState } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps';
import { LoopAnimation } from '@/lib/loopAnimation';

// The mark beside a step or a chapter of a host's setup, for where it has got to: an
// empty grey circle before it starts; the spinner, turning (LoopAnimation.useSpin), while
// it runs; a green check once it's done, which pops in from 60% of its size over 200ms,
// as the sidebar's marks do (StatusMark), or is there at once when the step found what it
// needed already there; the amber hand of a tab that needs you while it waits on you; an
// amber triangle when it's done with a warning; and a red circle with ! when it failed.
// 16px, hidden from screen readers, as the words beside it say where it is. Under reduced
// motion the check comes at once and the spinner holds still.
interface StepStatusIconProps {
  state: SetupStepState;
}

export function StepStatusIcon({ state }: StepStatusIconProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  if (state === 'running') return <Spinner ref={spin} size={16} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0 text-foreground" />;
  if (state === 'done') {
    return (
      <CheckCircle
        size={16}
        stroke={1.5}
        aria-hidden="true"
        className="shrink-0 text-success animate-in fade-in-0 zoom-in-60 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
      />
    );
  }
  if (state === 'found') return <CheckCircle size={16} stroke={1.5} aria-hidden="true" className="shrink-0 text-success" />;
  if (state === 'needs') return <Hand size={16} stroke={1.5} aria-hidden="true" className="shrink-0 text-needs-input" />;
  if (state === 'warning') return <DangerTriangle size={16} stroke={1.5} aria-hidden="true" className="shrink-0 text-caution" />;
  if (state === 'failed') return <DangerCircle size={16} stroke={1.5} aria-hidden="true" className="shrink-0 text-destructive" />;
  return <Circle size={16} stroke={1.5} aria-hidden="true" className="shrink-0 text-passive" />;
}
