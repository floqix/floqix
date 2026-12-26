// Tests for the steps Add a container shows as it gets the container running on the local
// machine (startSteps.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { StartSteps } from './startSteps.ts';

// How big the container's image is, in bytes.
const SIZE = 296_400_000;

// What the download and the start each do, as Docker's commands.
const PULL = 'docker pull ghcr.io/floqix/floqix';
const RUN = 'docker run -d ghcr.io/floqix/floqix';

const DOCKER_FOUND = { id: 'docker', state: 'done', title: 'Docker is running' };
const START_TO_COME = { id: 'start', state: 'pending', title: 'Start the container', command: RUN };

test('all three steps show from the start, with the app looking for Docker', () => {
  // Given
  const state = { step: 'docker' } as const;

  // When
  const steps = StartSteps.of(state);

  // Then
  assert.deepEqual(steps, [
    { id: 'docker', state: 'running', title: 'Looking for Docker' },
    { id: 'download', state: 'pending', title: "Download the container's image", command: PULL },
    START_TO_COME,
  ]);
});

test("while Docker isn't there, its step needs you, and says what to do", () => {
  // Given
  const problem = { what: "Docker isn't running.", fix: 'Start it, such as by opening Docker Desktop, and this goes on by itself.' };

  // When
  const [docker] = StartSteps.of({ step: 'docker', problem });

  // Then
  assert.deepEqual(docker, { id: 'docker', state: 'needs', title: "Docker isn't running", fix: problem.fix });
});

test('a download says how much of the image has come, once its size is known', () => {
  // Given
  const state = { step: 'download', received: 199_100_000, size: SIZE } as const;

  // When
  const steps = StartSteps.of(state);

  // Then
  const expected = [DOCKER_FOUND, { id: 'download', state: 'running', title: "Downloading the container's image", detail: '199 of 296 MB', progress: 199_100_000 / SIZE, command: PULL }, START_TO_COME];
  assert.deepEqual(steps, expected);
});

test("a download says nothing of how much has come before Docker has said the image's size", () => {
  // Given
  const state = { step: 'download', received: 0 } as const;

  // When
  const [, download] = StartSteps.of(state);

  // Then
  assert.deepEqual(download, { id: 'download', state: 'running', title: "Downloading the container's image", command: PULL });
});

test("what has come is extracted in the download's step, with the size that came", () => {
  // Given
  const state = { step: 'extract', size: SIZE } as const;

  // When
  const [, download] = StartSteps.of(state);

  // Then
  assert.deepEqual(download, { id: 'download', state: 'running', title: "Extracting the container's image", detail: '296 MB', command: PULL });
});

test('the container starts after its image is downloaded', () => {
  // Given
  const state = { step: 'start', size: SIZE } as const;

  // When
  const steps = StartSteps.of(state);

  // Then
  const expected = [DOCKER_FOUND, { id: 'download', state: 'done', title: "Downloaded the container's image", detail: '296 MB', command: PULL }, { id: 'start', state: 'running', title: 'Starting the container', command: RUN }];
  assert.deepEqual(steps, expected);
});

test("a container that was here already is found, rather than downloaded, and it's running once it has answered", () => {
  // Given
  const state = { step: 'connected', reach: 'localhost' } as const;

  // When
  const steps = StartSteps.of(state);

  // Then
  const expected = [DOCKER_FOUND, { id: 'download', state: 'found', title: 'The container is already here', command: PULL }, { id: 'start', state: 'done', title: 'The container is running', command: RUN }];
  assert.deepEqual(steps, expected);
});

test("a download that fails says why in its step, and what to do, with the start still to come", () => {
  // Given
  const problem = { what: "The container's image didn't download.", fix: 'Check your internet connection, then try again.' };

  // When
  const steps = StartSteps.of({ step: 'failed', at: 'download', problem });

  // Then
  assert.deepEqual(steps, [DOCKER_FOUND, { id: 'download', state: 'failed', title: "The container's image didn't download", fix: problem.fix, command: PULL }, START_TO_COME]);
});

test("a container that doesn't start says why in the start's step, after what it downloaded", () => {
  // Given
  const problem = { what: "The container didn't start.", fix: 'port is already allocated' };

  // When
  const steps = StartSteps.of({ step: 'failed', at: 'start', problem, size: SIZE });

  // Then
  const expected = [
    DOCKER_FOUND,
    { id: 'download', state: 'done', title: "Downloaded the container's image", detail: '296 MB', command: PULL },
    { id: 'start', state: 'failed', title: "The container didn't start", fix: problem.fix, command: RUN },
  ];
  assert.deepEqual(steps, expected);
});
