import type { SetupStepState } from '../../../../components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps.ts';

// Where each step of a pretend setup has got to (see PretendSetup): finding Docker,
// downloading the container and starting it, which the app does on this computer alone;
// then, on either, reaching the container, and checking it's the one its command started.
export interface StepStates {
  docker: SetupStepState;
  download: SetupStepState;
  launch: SetupStepState;
  reach: SetupStepState;
  verify: SetupStepState;
}
