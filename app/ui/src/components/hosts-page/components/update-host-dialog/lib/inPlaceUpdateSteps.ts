import type { SetupStep } from '../../../../../lib/interfaces/SetupStep.ts';
import type { InPlaceUpdateState } from './in-place-update-state/inPlaceUpdateState.ts';

// The two steps of a host's update that its host server does itself, as the Hosts page's
// Update shows them, from where it has got to (InPlaceUpdateState): installing the latest
// version, and restarting. The host is back once the app has connected to it again, after which
// the dialog shows that it's up to date in their place.
export class InPlaceUpdateSteps {
  // The steps of updating the host named name to latest. With overdue, the host has been away
  // for longer than a restart takes.
  static of(state: InPlaceUpdateState, { name, latest, overdue }: { name: string; latest: string; overdue: boolean }): SetupStep[] {
    return [state.installStep(latest), state.restartStep(name, overdue)];
  }
}
