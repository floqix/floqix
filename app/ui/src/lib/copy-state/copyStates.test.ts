// Tests for what the page says of how a project's copy is (copyState.ts and the states that extend
// it). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ProjectCopy } from '../../components/skills-page/lib/project-copies/interfaces/ProjectCopy.ts';
import type { CopyState } from './copyState.ts';
import { CopyStates } from './copyStates.ts';

const PROJECT = { id: 1, name: 'shop', path: '/code/shop', open: true };
const HOST = { id: 1, name: 'build-box', address: 'build-box', reach: 'floqix@build-box:2222 ssh-ed25519 AAAA' };

// A copy in state in a project on a host, which couldn't be written, should the state say so.
function copyOf(state: CopyState): ProjectCopy {
  return { project: PROJECT, host: HOST, state, problem: '.floqix/skills is a link, so Floqix writes nothing there.' };
}

test('each state says why on a line of its own, where there is more to say than its label', () => {
  // Given
  const states = [CopyStates.SYNCED, CopyStates.OLDER, CopyStates.EDITED, CopyStates.MISSING, CopyStates.OFF, CopyStates.OUTDATED_HOST, CopyStates.FAILED];

  // When
  const reasons = states.map((state) => state.reason(copyOf(state)));

  // Then
  const expected = [
    '',
    '',
    'Changed in the project',
    'No copy there',
    'Turned off in the project',
    'Update build-box on the Hosts page',
    '.floqix/skills is a link, so Floqix writes nothing there.',
  ];
  assert.deepEqual(reasons, expected);
});

test('on one line, each says it after its label, or else how long ago it was last synced', () => {
  // Given
  const states = [CopyStates.SYNCED, CopyStates.OLDER, CopyStates.EDITED, CopyStates.OUTDATED_HOST, CopyStates.FAILED, CopyStates.OFFLINE];

  // When
  const lines = states.map((state) => `${state.label}${state.separator}${state.note(copyOf(state), '6d ago')}`);

  // Then
  const expected = [
    'Synced 6d ago',
    'Out of sync · last synced 6d ago',
    'Out of sync · changed in the project',
    "Can't check · update build-box on the Hosts page",
    "Couldn't sync: .floqix/skills is a link, so Floqix writes nothing there.",
    'Offline · last synced 6d ago',
  ];
  assert.deepEqual(lines, expected);
});

test("a state's text names it, and text from a later version that names none leaves it unknown", () => {
  // Given
  const texts = ['edited', 'outdated', 'from-a-later-version'];

  // When
  const states = texts.map(CopyStates.of);

  // Then
  assert.deepEqual(states, [CopyStates.EDITED, CopyStates.OUTDATED_HOST, CopyStates.CHECKING]);
});
