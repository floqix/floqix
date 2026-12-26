// Tests for a request to the main process that always answers (bridgeRequest.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RollbackPreview, SendResult } from '../../../lib/bridge.ts';
import { BridgeRequest } from './bridgeRequest.ts';

test('a request answers with what the main process says', async () => {
  // Given
  const request = (): Promise<SendResult> => Promise.resolve({ error: 'The run has ended.' });

  // When
  const result = await BridgeRequest.result(request);

  // Then
  assert.deepEqual(result, { error: 'The run has ended.' });
});

test('a request that fails, whether as it goes or before, answers with what went wrong', async () => {
  // Given
  const requests: (() => Promise<SendResult>)[] = [
    () => Promise.reject(new Error("No handler registered for 'claude:stop'")),
    () => {
      throw new Error('window.claude.stop is not a function');
    },
  ];

  // When
  const results = await Promise.all(requests.map(BridgeRequest.result));

  // Then
  assert.deepEqual(results, [{ error: "No handler registered for 'claude:stop'" }, { error: 'window.claude.stop is not a function' }]);
});

test('a request whose answer says what went wrong in its own words answers so when it fails', async () => {
  // Given
  const request = (): Promise<RollbackPreview> => Promise.reject('the main process went away');

  // When
  const preview = await BridgeRequest.answer(request, (unavailable): RollbackPreview => ({ unavailable }));

  // Then
  assert.deepEqual(preview, { unavailable: 'the main process went away' });
});
