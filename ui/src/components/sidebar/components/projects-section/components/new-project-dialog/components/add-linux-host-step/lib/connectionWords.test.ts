// Tests for what Add a host says as the app connects to the host (connectionWords.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConnectionWords } from './connectionWords.ts';
import { HostSetupSteps } from './hostSetupSteps.ts';
import type { HostConnectionView } from './interfaces/HostConnectionView.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

const NOT_AUTHORIZED = { state: 'running', waitsForCommand: true } as const;

// The host build-box, with its first two steps as reach and verify say.
function view(reach: Partial<SetupStep>, verify: Partial<SetupStep> = {}, fields: Partial<HostConnectionView> = {}): HostConnectionView {
  const steps = [
    { ...HostSetupSteps.pending('reach'), elapsed: 0, ...reach },
    { ...HostSetupSteps.pending('verify'), elapsed: 0, ...verify },
  ];
  return { address: 'build-box', port: '22', steps, host: null, overdue: false, settingUp: false, stopped: false, ...fields };
}

test('each part of connecting says what the app is doing, or waits for', () => {
  // Given
  const views = [
    view({}, {}, { address: '', steps: undefined }),
    view({ state: 'running' }),
    view({ state: 'running', problem: "build-box didn't respond." }),
    view({ state: 'done' }, NOT_AUTHORIZED),
    view({ state: 'done' }, { state: 'running' }),
    view({ state: 'done' }, { state: 'running', problem: 'The SSH connection failed.' }),
    view({ state: 'done' }, { state: 'done' }),
    view({ state: 'done' }, { state: 'failed', problem: 'No SSH client.' }),
    view({ state: 'done' }, { state: 'done' }, { stopped: true }),
  ];

  // When
  const titles = views.map((each) => ConnectionWords.line(each).title);

  // Then
  assert.deepEqual(titles, [
    "Enter the host's address, and the app connects by itself",
    'Looking for build-box',
    "Can't connect to build-box yet",
    'Waiting for the command to run',
    'Connecting to build-box',
    "Can't connect to build-box yet",
    'Connected to build-box',
    "Couldn't connect to build-box",
    'Stopped setting up build-box',
  ]);
});

test('the address says whether the host answers', () => {
  // Given
  const views = [view({}, {}, { steps: undefined }), view({ state: 'running' }), view({ state: 'running', problem: 'No.' }), view({ state: 'done' }, NOT_AUTHORIZED)];

  // When
  const lookups = views.map(ConnectionWords.lookup);

  // Then
  assert.deepEqual(lookups, [undefined, 'looking', 'no-answer', 'found']);
});

test('what to check shows only once the command has taken long', () => {
  // Given
  const views = [view({ state: 'done' }, NOT_AUTHORIZED), view({ state: 'done' }, NOT_AUTHORIZED, { overdue: true })];

  // When
  const counts = views.map((each) => ConnectionWords.line(each).notes.length);

  // Then
  assert.deepEqual(counts, [0, 3]);
});
