import type { SetupStep } from '../../../../../../lib/interfaces/SetupStep.ts';
import { SetupStepStates } from '../../../../../../lib/setup-step-state/setupStepStates.ts';

// Where a host server that updates itself has got to (see HostServerUpdate): installing the
// latest version (InstallingVersion); restarting, with the version it installed
// (RestartingHostServer); or neither, as it couldn't install it (InstallFailed). Each is a class
// that extends this one, and says its two steps, as the Hosts page's Update shows them (see
// InPlaceUpdateSteps).
export abstract class InPlaceUpdateState {
  // Whether it couldn't install the version.
  isFailed() {
    return false;
  }

  // The step of installing latest, the version the app knows as the latest.
  abstract installStep(latest: string): SetupStep;

  // The step of restarting the host server on the host named name, which is still to come until
  // the version is installed. With overdue, the host has been away for longer than a restart
  // takes.
  restartStep(_name: string, _overdue: boolean): SetupStep {
    return { id: 'restart', state: SetupStepStates.PENDING, title: 'Restart the host server' };
  }
}
