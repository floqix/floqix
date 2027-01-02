// Tests for what came of enabling, disabling or uninstalling a plugin
// (pluginChanges.main.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ClaudeCommandOutcome } from '../../claude-command/ClaudeCommandOutcome.main.ts';
import { PluginChanges } from './pluginChanges.main.ts';

test('claude that ends with code 0 has done it', () => {
  // Given
  const outcome = { stdout: '', said: '✔ Successfully disabled plugin: code-review', code: 0 };

  // When
  const change = PluginChanges.of(outcome, 'disable');

  // Then
  assert.deepEqual(change, {});
});

test("claude that fails says why in its words, without its mark", () => {
  // Given
  const said = '✘ Failed to disable plugin "a@m": Plugin "a@m" is already disabled\n';

  // When
  const change = PluginChanges.of({ stdout: '', said, code: 1 }, 'disable');

  // Then
  assert.deepEqual(change, { problem: 'Failed to disable plugin "a@m": Plugin "a@m" is already disabled' });
});

test("claude that doesn't end in time says so", () => {
  // Given
  const outcome: ClaudeCommandOutcome = { stdout: '', said: '', late: true };

  // When
  const change = PluginChanges.of(outcome, 'uninstall');

  // Then
  assert.deepEqual(change, { problem: "Claude Code didn't uninstall it in time." });
});
