// Tests for the arguments the installed claude is given for its plugins
// (realClaudePlugins.main.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RealClaudePlugins } from './realClaudePlugins.main.ts';

test('disabling a plugin names its scope, and its ID after --', () => {
  // When
  const args = RealClaudePlugins.enableArgs('-odd@m', 'project', false);

  // Then
  assert.deepEqual(args, ['disable', '--scope', 'project', '--', '-odd@m']);
});

test('uninstalling a plugin names its scope, and its ID after --', () => {
  // When
  const args = RealClaudePlugins.uninstallArgs('code-review@m', 'user');

  // Then
  assert.deepEqual(args, ['uninstall', '--scope', 'user', '--', 'code-review@m']);
});
