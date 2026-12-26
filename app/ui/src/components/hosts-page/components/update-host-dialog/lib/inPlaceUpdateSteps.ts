import type { SetupStep } from '../../../../../lib/interfaces/SetupStep.ts';

// Where a host server that updates itself has got to (see HostServerUpdate): installing the
// latest version; restarting, with version installed; or neither, as it couldn't install it, with
// why, in a sentence (problem).
export type InPlaceUpdateState = { step: 'install' } | { step: 'restart'; version: string } | { step: 'failed'; problem: string };

// The two steps of a host's update that its host server does itself, as the Hosts page's
// Update shows them, from where it has got to (InPlaceUpdateState): installing the latest
// version, and restarting. The host is back once the app has connected to it again, after which
// the dialog shows that it's up to date in their place.
export class InPlaceUpdateSteps {
  // The steps of updating the host named name to latest. With overdue, the host has been away
  // for longer than a restart takes.
  static of(state: InPlaceUpdateState, { name, latest, overdue }: { name: string; latest: string; overdue: boolean }): SetupStep[] {
    return [InPlaceUpdateSteps.install(state, latest), InPlaceUpdateSteps.restart(state, name, overdue)];
  }

  // The host server may find a version that has come out since the app read the latest, so once
  // it's installed, the step says which it was.
  private static install(state: InPlaceUpdateState, latest: string): SetupStep {
    if (state.step === 'failed') return { id: 'install', state: 'failed', title: `Couldn't install version ${latest}`, fix: state.problem };
    if (state.step === 'restart') return { id: 'install', state: 'done', title: `Installed version ${state.version}` };
    return { id: 'install', state: 'running', title: `Installing version ${latest}` };
  }

  private static restart(state: InPlaceUpdateState, name: string, overdue: boolean): SetupStep {
    if (state.step !== 'restart') return { id: 'restart', state: 'pending', title: 'Restart the host server' };
    if (overdue) return { id: 'restart', state: 'needs', title: `Still no answer from ${name}`, fix: 'The app keeps trying.' };
    return { id: 'restart', state: 'running', title: 'Restarting the host server' };
  }
}
