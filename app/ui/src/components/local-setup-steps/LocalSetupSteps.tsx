import { SetupStepSummary } from '@/components/setup-step-summary/SetupStepSummary';
import type { LocalSetupState } from '@/lib/bridge';
import { StartSteps } from './lib/startSteps';

// Getting the container running on the local machine, to add, reconnect or update it, which
// the app does all by itself: where it has got to (setup), as a step for each thing it
// does (SetupStepSummary): finding Docker, and the folder to mount, if there's one,
// downloading the container's image, with a thin progress bar and how much of it has come, and
// starting the container. While Docker isn't there, its step says what to do, and goes on by
// itself once it is; what fails says why, with Try again (onRetry). A container that runs here
// already is connected to in a moment, unless it hasn't the folder mounted: then it's yours to
// say whether to recreate it (onRecreate).
interface LocalSetupStepsProps {
  setup: LocalSetupState;
  onRetry: () => void;
  onRecreate?: () => void;
}

export function LocalSetupSteps({ setup, onRetry, onRecreate }: LocalSetupStepsProps) {
  return <SetupStepSummary steps={StartSteps.of(setup)} label="Starting the container" onRetry={onRetry} onAction={onRecreate} />;
}
