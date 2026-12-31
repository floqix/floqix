// Tests for RequestParams (requestParams.ts): the files it takes. What the server answers a
// request whose params it refuses is in server.test.ts.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Refusal } from '../../../protocol/refusal.ts';
import { Testing } from '../../../testing.ts';
import { RequestParams } from './requestParams.ts';

test('refuses the path of a file outside its folder', () => {
  // Given
  const files = ['SKILL.md', '.claude-plugin/plugin.json', '../escaped', 'a/../../escaped', '/absolute', 'a//b', './a', 'a\\b', ''];

  // When
  const refused = files.filter((file) => Testing.failsWith(() => new RequestParams({ plugin: { [file]: '' } }).filesIfAny('plugin'), Refusal));

  // Then
  assert.deepEqual(refused, files.slice(2));
});

test('takes an object as one, and refuses anything else', () => {
  // Given
  const values = [{ command: 'notes' }, ['notes'], 'notes', null, undefined];

  // When
  const refused = values.filter((config) => Testing.failsWith(() => new RequestParams({ config }).object('config'), Refusal));

  // Then
  assert.deepEqual(refused, values.slice(1));
});
