import type { StepStates } from '@/pages/container-setup-review/lib/interfaces/StepStates';
import type { SetupState } from '@/pages/container-setup-review/lib/interfaces/SetupState';
import { SetupWords } from '@/pages/container-setup-review/lib/setupWords';
import { StepLine } from './StepLine';

// Steps the app does by itself (steps, see SetupWords), as they go, one under another, with
// a bar under the download while it runs. label names them for screen readers.
interface OwnStepsProps {
  state: SetupState;
  steps: readonly (keyof StepStates)[];
  label: string;
}

export function OwnSteps({ state, steps, label }: OwnStepsProps) {
  return (
    <ol aria-label={label} className="flex flex-col gap-px">
      {steps.map((step) => {
        const { title, detail } = SetupWords.step(step, state);
        const downloading = step === 'download' && state.steps.download === 'running';
        return <StepLine key={step} state={state.steps[step]} title={title} detail={detail} progress={downloading ? state.downloaded : undefined} />;
      })}
    </ol>
  );
}
