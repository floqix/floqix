import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PermissionModes } from './permissionModes.ts';

test('claude names each mode the picker has as it runs, Manual as default', () => {
  // Given
  const modes = PermissionModes.ALL;

  // When
  const names = modes.map((mode) => mode.claudeName);

  // Then
  assert.deepEqual(names, ['auto', 'default', 'acceptEdits', 'dontAsk', 'bypassPermissions']);
});

test("claude's names for the modes, and ours, lead back to the picker's; Plan to none", () => {
  // Given
  const names = ['default', 'manual', 'acceptEdits', 'plan'];

  // When
  const texts = names.map((name) => PermissionModes.ofClaudeName(name)?.text);

  // Then
  assert.deepEqual(texts, ['manual', 'manual', 'acceptEdits', undefined]);
});

test('text that names no mode is Manual, as Claude Code starts in', () => {
  // Given
  const texts = ['bypassPermissions', 'ultra', ''];

  // When
  const modes = texts.map((text) => PermissionModes.of(text).text);

  // Then
  assert.deepEqual(modes, ['bypassPermissions', 'manual', 'manual']);
});
