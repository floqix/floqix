import { MeterBar } from '@/components/common/MeterBar';
import { ContainerChecklist } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/ContainerChecklist';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/NumberedStep';
import { StepLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepLine';
import { TryAgain } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/TryAgain';
import type { Host } from '@/lib/bridge';
import { HostLine } from '@/lib/hostLine';
import { LocalSetupRun } from './lib/localSetupRun';
import { StartSteps } from './lib/startSteps';

// Add a container on the local machine: one numbered step, which the app does all by itself
// from the moment it shows (LocalSetupRun), and signing Claude in (ContainerChecklist). In
// the step, a line for each thing the app does (StepLine): finding Docker, downloading
// the container's image, with a thin progress bar and how much of it has come, and
// starting the container. While Docker isn't there, its line says what to do, and goes on
// by itself once it is; what fails says why, with Try again. A container that runs here
// already is connected to in a moment.
interface LocalSetupStepsProps {
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach'>) => Host;
  onContinue: () => void;
}

export function LocalSetupSteps({ onBack, onAdd, onContinue }: LocalSetupStepsProps) {
  const run = LocalSetupRun.useLocalSetupRun();
  const state = run.state();
  const steps = StartSteps.of(state);
  const connected = state.step === 'connected';
  // The step that's under way, or that keeps it from going on, for a screen reader to hear
  // as it changes.
  const current = steps.find((step) => step.state !== 'done' && step.state !== 'found');

  return (
    <ContainerChecklist name={HostLine.LOCAL_MACHINE} reach={connected ? state.reach : undefined} startSteps={1} onBack={onBack} onAdd={onAdd} onContinue={onContinue}>
      <NumberedStep number={1} title="Start the container on your local machine" done={connected}>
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
                {step.state === 'failed' && <TryAgain fix={step.fix ?? ''} onRetry={run.retry} />}
              </StepLine>
            </li>
          ))}
        </ol>
      </NumberedStep>
    </ContainerChecklist>
  );
}
