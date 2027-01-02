// Tests for IncomingLines (incomingLines.ts), which hostServer.test.ts doesn't check, as each
// of its requests comes in a chunk of its own: lines that come in pieces, several in one
// chunk, and the length of the line still coming.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IncomingLines } from './incomingLines.ts';

test('gives each line once its line break comes, put together from the chunks it came in', () => {
  // Given
  const incoming = new IncomingLines();
  const chunks = ['{"id"', ':1}\n{"id"', ':2}', '\n'];

  // When
  const lines = chunks.map((chunk) => incoming.add(chunk));

  // Then
  assert.deepEqual(lines, [[], ['{"id":1}'], [], ['{"id":2}']]);
});

test('gives every line a chunk ends, an empty one too', () => {
  // Given
  const incoming = new IncomingLines();

  // When
  const lines = incoming.add('{"id":1}\n\n{"id":2}\n');

  // Then
  assert.deepEqual(lines, ['{"id":1}', '', '{"id":2}']);
});

test('says whether the line still coming is longer than a length, counting none before it', () => {
  // Given
  const incoming = new IncomingLines();
  incoming.add('{"id":1}\n{"data":"');
  incoming.add('xyz');

  // When
  const longer = [11, 12].map((most) => incoming.isLongerThan(most));

  // Then
  assert.deepEqual(longer, [true, false]);
});

test('lets go of the line still coming', () => {
  // Given
  const incoming = new IncomingLines();
  incoming.add('{"id"');
  incoming.drop();

  // When
  const lines = incoming.add(':1}\n');

  // Then
  assert.deepEqual(lines, [':1}']);
});
