// Tests for what came of enabling, disabling or uninstalling a plugin
// (pluginChanges.main.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PluginChanges } from './pluginChanges.main.ts';

test('claude that ends with code 0 has done it', () => {
  // Given
  const outcome = { kind: 'ended' as const, code: 0, stdout: '', said: '✔ Successfully disabled plugin: code-review' };

  // When
  const change = PluginChanges.of(outcome, 'disable');

  // Then
  assert.deepEqual(change, {});
});

test("claude that fails says why in its words, without its mark", () => {
  // Given
  const said = '✘ Failed to disable plugin "a@m": Plugin "a@m" is already disabled\n';

  // When
  const change = PluginChanges.of({ kind: 'ended', code: 1, stdout: '', said }, 'disable');

  // Then
  assert.deepEqual(change, { problem: 'Failed to disable plugin "a@m": Plugin "a@m" is already disabled' });
});

test("claude that doesn't end in time says so", () => {
  // When
  const change = PluginChanges.of({ kind: 'late' }, 'uninstall');

  // Then
  assert.deepEqual(change, { problem: "Claude Code didn't uninstall it in time." });
});
