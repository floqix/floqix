// Tests for the arguments the installed claude is given for its plugins
// (realClaudePlugins.main.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RealClaudePlugins } from './realClaudePlugins.main.ts';

test('disabling a plugin names its scope, and its ID after --', () => {
  // Given
  // Without the --, claude would take it for an option.
  const id = '-odd@m';

  // When
  const args = RealClaudePlugins.enableArgs(id, 'project', false);

  // Then
  assert.deepEqual(args, ['disable', '--scope', 'project', '--', id]);
});

test('uninstalling a plugin names its scope, and its ID after --', () => {
  // Given
  const id = 'code-review@m';

  // When
  const args = RealClaudePlugins.uninstallArgs(id, 'user');

  // Then
  assert.deepEqual(args, ['uninstall', '--scope', 'user', '--', id]);
});
