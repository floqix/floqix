// Tests for RequestParams (requestParams.ts): the files and the copies it takes. What the server answers
// a request whose params it refuses is in hostServer.test.ts.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Refusal } from '../../../refusal/refusal.ts';
import { ThrownError } from '../../../test-helpers/thrownError.ts';
import { RequestParams } from './requestParams.ts';

test('refuses the path of a file outside its folder', () => {
  // Given
  const files = ['SKILL.md', '.claude-plugin/plugin.json', '../escaped', 'a/../../escaped', '/absolute', 'a//b', './a', 'a\\b', ''];

  // When
  const refused = files.filter((file) => ThrownError.of(() => new RequestParams({ plugin: { [file]: '' } }).filesIfAny('plugin')) instanceof Refusal);

  // Then
  assert.deepEqual(refused, files.slice(2));
});

test('refuses a copy whose name leads elsewhere, or is hidden', () => {
  // Given
  const names = ['deploy', 'code-review@acme-tools', '..', '../deploy', 'a/b', 'a\\b', '.hidden', ''];

  // When
  const refused = names.filter((name) => ThrownError.of(() => new RequestParams({ name, hash: 'a'.repeat(64) }).copyVersion()) instanceof Refusal);

  // Then
  assert.deepEqual(refused, names.slice(2));
});

test("refuses what isn't the hash of a copy", () => {
  // Given
  const hashes = ['0123456789abcdef'.repeat(4), '../'.repeat(20), 'a'.repeat(63), 'A'.repeat(64), ''];

  // When
  const refused = hashes.filter((hash) => ThrownError.of(() => new RequestParams({ name: 'deploy', hash }).copyVersion()) instanceof Refusal);

  // Then
  assert.deepEqual(refused, hashes.slice(1));
});

test('takes an object as one, and refuses anything else', () => {
  // Given
  const values = [{ command: 'notes' }, ['notes'], 'notes', null, undefined];

  // When
  const refused = values.filter((config) => ThrownError.of(() => new RequestParams({ config }).object('config')) instanceof Refusal);

  // Then
  assert.deepEqual(refused, values.slice(1));
});
