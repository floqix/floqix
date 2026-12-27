// Tests for the steps a host's Update shows as its host server updates itself
// (inPlaceUpdateSteps.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SetupStepStates } from '../../../../../lib/setup-step-state/setupStepStates.ts';
import { InstallFailed } from './in-place-update-state/installFailed.ts';
import { InstallingVersion } from './in-place-update-state/installingVersion.ts';
import { RestartingHostServer } from './in-place-update-state/restartingHostServer.ts';
import { InPlaceUpdateSteps } from './inPlaceUpdateSteps.ts';

const BUILD_BOX = { name: 'build-box', latest: '1.6.7', overdue: false };

test('both steps show from the start, with the latest version being installed', () => {
  // Given
  const state = new InstallingVersion();

  // When
  const steps = InPlaceUpdateSteps.of(state, BUILD_BOX);

  // Then
  assert.deepEqual(steps, [
    { id: 'install', state: SetupStepStates.RUNNING, title: 'Installing version 1.6.7' },
    { id: 'restart', state: SetupStepStates.PENDING, title: 'Restart the host server' },
  ]);
});

test('the host server restarts once a version is installed, which can be newer than the one the app knew', () => {
  // Given
  const state = new RestartingHostServer('1.6.8');

  // When
  const steps = InPlaceUpdateSteps.of(state, BUILD_BOX);

  // Then
  assert.deepEqual(steps, [
    { id: 'install', state: SetupStepStates.DONE, title: 'Installed version 1.6.8' },
    { id: 'restart', state: SetupStepStates.RUNNING, title: 'Restarting the host server' },
  ]);
});

test("a host that takes longer to come back than a restart does says that it hasn't answered", () => {
  // Given
  const state = new RestartingHostServer('1.6.7');

  // When
  const [, restart] = InPlaceUpdateSteps.of(state, { ...BUILD_BOX, overdue: true });

  // Then
  assert.deepEqual(restart, { id: 'restart', state: SetupStepStates.NEEDS_INPUT, title: 'Still no answer from build-box', fix: 'The app keeps trying.' });
});

test("a version that couldn't be installed says why, with the restart still to come", () => {
  // Given
  const problem = "Couldn't download the latest version of the host server: curl: (6) Could not resolve host: floqix.com";

  // When
  const steps = InPlaceUpdateSteps.of(new InstallFailed(problem), BUILD_BOX);

  // Then
  assert.deepEqual(steps, [
    { id: 'install', state: SetupStepStates.FAILED, title: "Couldn't install version 1.6.7", fix: problem },
    { id: 'restart', state: SetupStepStates.PENDING, title: 'Restart the host server' },
  ]);
});
