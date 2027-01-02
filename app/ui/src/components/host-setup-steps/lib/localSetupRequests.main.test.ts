// Tests for how the main process reads what the page asks of the container on the local machine
// (localSetupRequests.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { LocalSetupRequests } from './localSetupRequests.main.ts';

// A folder's path, as the system that runs the tests writes it.
const FOLDER = path.resolve('/srv/code');

test('reads the folder the container is to have, and whether it may be recreated', () => {
  // Given
  const sent = [{}, { mount: FOLDER }, { mount: '' }, { mount: FOLDER, recreate: true }];

  // When
  const requests = sent.map(LocalSetupRequests.read);

  // Then
  assert.deepEqual(requests, sent);
});

test("writes the folder's path as the local machine's system does", () => {
  // Given
  const sent = [`${FOLDER}/`, FOLDER.replaceAll('\\', '/'), `${FOLDER}/src/..`].map((mount) => ({ mount }));

  // When
  const requests = sent.map(LocalSetupRequests.read);

  // Then
  assert.deepEqual(requests, [{ mount: FOLDER }, { mount: FOLDER }, { mount: FOLDER }]);
});

test("takes nothing that isn't a request, or whose folder has no absolute path", () => {
  // Given
  const sent = [undefined, null, 'localhost', { mount: 'code' }, { mount: 5 }];

  // When
  const requests = sent.map(LocalSetupRequests.read);

  // Then
  assert.deepEqual(requests, [undefined, undefined, undefined, undefined, undefined]);
});

test('has the container recreated only when that is asked for outright', () => {
  // Given
  const sent = [{ recreate: false }, { recreate: 'yes' }, { recreate: 1 }];

  // When
  const requests = sent.map(LocalSetupRequests.read);

  // Then
  assert.deepEqual(requests, [{}, {}, {}]);
});
