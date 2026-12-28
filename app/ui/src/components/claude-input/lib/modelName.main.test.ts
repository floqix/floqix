// Tests for a model's name as Claude Code shows it (modelName.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ModelName } from './modelName.main.ts';

test("a model's name is made from Claude's own ID for it, and an ID of another form stays as it is", () => {
  // Given
  const ids = ['claude-opus-5-5', 'claude-opus-5-5[1m]', 'claude-haiku-4-5-20251001', 'claude-sonnet-5', 'haiku', 'my-company-opus'];

  // When
  const names = ids.map((id) => ModelName.of(id));

  // Then
  assert.deepEqual(names, ['Opus 5.5', 'Opus 5.5', 'Haiku 4.5', 'Sonnet 5', 'haiku', 'my-company-opus']);
});

test('only a name made from an ID is a name, not an ID of another form', () => {
  // Given
  const names = ['Opus 5.5', 'Sonnet 5', 'opus[1m]', 'my-company-opus', 'us.anthropic.claude-opus-5-5-v1:0'];

  // When
  const are = names.map((name) => ModelName.isName(name));

  // Then
  assert.deepEqual(are, [true, true, false, false, false]);
});
