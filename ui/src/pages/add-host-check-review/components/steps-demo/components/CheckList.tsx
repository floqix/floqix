import { CheckCircle, DangerCircle, Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';
import { ConnectionCheck, type CheckState } from '../../../lib/connectionCheck';

// How the marks draw Myna's icons: 16px, cropped to the 18-unit frame Myna draws in, with
// the stroke thinned to match, as the sidebar's marks are at 12px (StatusMark).
const ICON = { size: 16, viewBox: '1.2 1.2 21.6 21.6', stroke: 1.5 };
// The pop a mark comes in with, as the sidebar's do.
const POP = 'animate-in fade-in-0 zoom-in-60 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none';

// Where one step of a check is.
type StepState = 'waiting' | 'running' | 'passed' | 'failed';

// Where the step numbered step is, in a check that's at state.
function stepState(step: number, state: CheckState): StepState {
  if (state.phase === 'connected') return 'passed';
  if (state.phase === 'idle') return 'waiting';
  if (step < state.step) return 'passed';
  if (step > state.step) return 'waiting';
  return state.phase === 'failed' ? 'failed' : 'running';
}

// What screen readers hear after each step's name.
const SPOKEN: Record<StepState, string> = { waiting: 'to come', running: 'under way', passed: 'done', failed: 'failed' };

// Option B's list of what the app checks to reach the host at address, while it checks
// (state): each step one under another, 12px apart, 20px in from the popup's sides, its
// mark in a 16px column and its name in 14px beside it, near-black once it has started
// and grey before. The marks are the sidebar's for a session's agent (StatusMark): a
// grey dot for a step to come, the working blue's spinner while it runs, then the green
// check once it has passed, or the red alert if it failed, each popping in as it comes.
// Under a step that runs long, Still trying… in 12px grey; under one that failed, what
// went wrong (failure) in red and what to do in grey. It fades in over 150ms as it takes
// the fields' place.
interface CheckListProps {
  state: CheckState;
  address: string;
  failure: { what: string; fix: string };
}

export function CheckList({ state, address, failure }: CheckListProps) {
  return (
    <ol aria-label="What the app checks" className="flex animate-in flex-col gap-3 px-5 pt-1 pb-3 fade-in-0 duration-150 motion-reduce:animate-none">
      {ConnectionCheck.steps(address).map((title, step) => {
        const at = stepState(step, state);
        return (
          <li key={title} className="grid grid-cols-[16px_minmax(0,1fr)] gap-x-3">
            <span className="flex h-5 items-center justify-center">
              <StepMark state={at} />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className={`text-label ${at === 'waiting' ? 'text-muted-foreground' : 'text-foreground'}`}>
                {title}
                <span className="sr-only">, {SPOKEN[at]}</span>
              </span>
              {at === 'running' && state.phase === 'checking' && state.slow && (
                <span className="animate-in text-small-relaxed text-muted-foreground fade-in-0 duration-150 motion-reduce:animate-none">Still trying…</span>
              )}
              {at === 'failed' && (
                <p className="animate-in text-small-relaxed fade-in-0 duration-150 motion-reduce:animate-none">
                  <span className="text-destructive">{failure.what}</span> <span className="text-muted-foreground">{failure.fix}</span>
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// A step's mark, for where it is (state).
interface StepMarkProps {
  state: StepState;
}

function StepMark({ state }: StepMarkProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  if (state === 'running') return <Spinner {...ICON} ref={spin} aria-hidden="true" className="shrink-0 text-working" />;
  if (state === 'passed') return <CheckCircle {...ICON} aria-hidden="true" className={`shrink-0 text-success ${POP}`} />;
  if (state === 'failed') return <DangerCircle {...ICON} aria-hidden="true" className={`shrink-0 text-destructive ${POP}`} />;
  return <span aria-hidden="true" className="size-1.5 rounded-full bg-status-quiet" />;
}
