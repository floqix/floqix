import { MeterBar } from '@/components/common/MeterBar';
import type { SetupState } from '@/pages/container-setup-review/lib/interfaces/SetupState';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';

// Starting the container on this computer, as a step on a page of its own: what the app is
// doing now, in 17px semibold, how much of the container has come, in 13px grey figures,
// and a bar under them, which fills as it downloads. There's nothing to press.
interface StartHereStageProps {
  state: SetupState;
}

export function StartHereStage({ state }: StartHereStageProps) {
  const running = SetupWords.START_STEPS.find((step) => state.steps[step] === 'running') ?? 'launch';

  return (
    <div className="flex flex-col gap-3">
      <div role="status" className="flex flex-col gap-0.5">
        <h5 className="text-state-heading text-foreground">{SetupWords.step(running, state).title}</h5>
        <p className="text-control text-muted-foreground tabular-nums">{running === 'download' ? SetupWords.downloaded(state) : 'This takes a moment.'}</p>
      </div>
      <MeterBar parts={[{ value: state.downloaded, tone: 'success' }]} total={1} />
      <p className="text-small-relaxed text-muted-foreground">Only the first time. It goes on by itself, so you can leave this open and do something else.</p>
    </div>
  );
}
