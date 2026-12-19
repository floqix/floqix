import type { CheckState } from '../../../lib/connectionCheck';

// How far along a check (state) is, as a thin bar along the top edge of the popup: 2px
// tall, filling from the left a third for each step. While a step runs, the bar eases
// halfway into its third over 400ms, and once the step takes long, creeps on toward the
// third's end over 3.5s, so it never sits still while the app waits. It's the working
// blue while the check goes, turns the green of what's done and fills whole once the host
// answers, and turns red where it stopped when a step fails. It's not there before a check
// starts. Under reduced motion it moves at once.
interface ProgressEdgeProps {
  state: CheckState;
}

export function ProgressEdge({ state }: ProgressEdgeProps) {
  let fraction = 0;
  let pace = 'duration-400 ease-[cubic-bezier(0.23,1,0.32,1)]';
  let fill = 'bg-working';
  if (state.phase === 'checking') {
    fraction = (state.step + (state.slow ? 0.9 : 0.5)) / 3;
    if (state.slow) pace = 'duration-3500 ease-linear';
  } else if (state.phase === 'connected') {
    fraction = 1;
    fill = 'bg-success';
  } else if (state.phase === 'failed') {
    fraction = (state.step + 0.9) / 3;
    fill = 'bg-destructive';
  }

  return (
    <div aria-hidden="true" className={`absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden ${state.phase === 'idle' ? 'opacity-0' : ''}`}>
      <div
        style={{ transform: `scaleX(${fraction})` }}
        className={`h-full origin-left transition-[transform,background-color] motion-reduce:transition-none ${pace} ${fill}`}
      />
    </div>
  );
}
