import { MeterBar } from '@/components/common/MeterBar';
import { StepLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepLine';
import { TryAgain } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/TryAgain';
import type { LocalSetupState } from '@/lib/bridge';
import { StartSteps } from './lib/startSteps';

// Getting the container running on the local machine, in Add a container's second step,
// which the app does all by itself: where it has got to (setup), as a line for each thing
// it does (StepLine): finding Docker, downloading the container's image, with a thin
// progress bar and how much of it has come, and starting the container. While Docker isn't
// there, its line says what to do, and goes on by itself once it is; what fails says why,
// with Try again (onRetry). A container that runs here already is connected to in a moment.
interface LocalSetupStepsProps {
  setup: LocalSetupState;
  onRetry: () => void;
}

export function LocalSetupSteps({ setup, onRetry }: LocalSetupStepsProps) {
  const steps = StartSteps.of(setup);
  // The step that's under way, or that keeps it from going on, for a screen reader to hear
  // as it changes.
  const current = steps.find((step) => step.state !== 'done' && step.state !== 'found');

  return (
    <>
      <p role="status" className="sr-only">
        {current ? `${current.title}. ${current.fix ?? ''}` : "The container is running, and the app is connected to it."}
      </p>
      <ol aria-label="Starting the container" className="flex flex-col gap-px">
        {steps.map((step) => (
          <li key={step.id}>
            <StepLine state={step.state} title={step.title} detail={step.detail}>
              {step.progress !== undefined && (
                <div className="pb-1">
                  <MeterBar size="small" parts={[{ value: step.progress, tone: 'passive' }]} total={1} />
                </div>
              )}
              {step.state === 'needs' && <p className="text-small-relaxed text-muted-foreground [overflow-wrap:anywhere]">{step.fix}</p>}
              {step.state === 'failed' && <TryAgain fix={step.fix ?? ''} onRetry={onRetry} />}
            </StepLine>
          </li>
        ))}
      </ol>
    </>
  );
}
