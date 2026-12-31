// Tests for the settings that have claude work at an effort level that's picked
// (pickedEffort.main.ts). modelSettings.main.test.ts and settingsSwitcher.main.test.ts give them
// to the claude that's installed. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PickedEffort } from './pickedEffort.main.ts';

test('claude starts at a level picked with CLAUDE_CODE_EFFORT_LEVEL emptied, and with nothing changed when none is', () => {
  // Given
  const levels = ['low', undefined];

  // When
  const settings = levels.map((level) => PickedEffort.startSettings(level));

  // Then
  assert.deepEqual(settings, [{ env: { CLAUDE_CODE_EFFORT_LEVEL: '' } }, {}]);
});
