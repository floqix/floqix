// Tests for the --settings flag that claude starts with (settingsFlag.main.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SettingsFlag } from './settingsFlag.main.ts';

test('what several parts of the app set for claude goes in one --settings, as claude takes only the last', () => {
  // Given
  const skills = { permissions: { additionalDirectories: ['/skills/pdf'] } };
  const effort = { env: { CLAUDE_CODE_EFFORT_LEVEL: '' } };

  // When
  const [flag, json, ...rest] = SettingsFlag.args(skills, effort);

  // Then
  assert.deepEqual([flag, JSON.parse(json), rest], ['--settings', { ...skills, ...effort }, []]);
});

test('claude starts without --settings when no part of the app sets anything', () => {
  // Given
  const parts = [{}, {}];

  // When
  const args = SettingsFlag.args(...parts);

  // Then
  assert.deepEqual(args, []);
});
