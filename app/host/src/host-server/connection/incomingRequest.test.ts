// Tests for IncomingRequest (incomingRequest.ts), with what hostServer.test.ts doesn't check
// through a connection: what each kind of line is read as.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IncomingRequest } from './incomingRequest.ts';

// The ID and the message that reading line fails with.
function failureOf(line: string) {
  try {
    IncomingRequest.read(line);
    return undefined;
  } catch (error) {
    return error instanceof Error && 'id' in error ? { id: error.id, message: error.message } : error;
  }
}

test('reads a request’s ID, method and params', () => {
  // Given
  const line = '{"id":"a","method":"kill","params":{"process":"chat"}}';

  // When
  const request = IncomingRequest.read(line);

  // Then
  assert.deepEqual({ ...request }, { id: 'a', method: 'kill', params: { process: 'chat' } });
});

test('gives a request with no params, or with params that aren’t an object, none', () => {
  // Given
  const lines = ['{"id":1,"method":"list"}', '{"id":1,"method":"list","params":[1]}'];

  // When
  const params = lines.map((line) => IncomingRequest.read(line).params);

  // Then
  assert.deepEqual(params, [{}, {}]);
});

test('rejects a line that isn’t a request, with its ID when it has one', () => {
  // Given
  const lines = ['{', '[]', '{"method":"list"}', '{"id":7}'];

  // When
  const failures = lines.map(failureOf);

  // Then
  const incomplete = 'A request has an id, a method and its params.';
  assert.deepEqual(failures, [
    { id: undefined, message: "A request wasn't JSON." },
    { id: undefined, message: incomplete },
    { id: undefined, message: incomplete },
    { id: 7, message: incomplete },
  ]);
});
